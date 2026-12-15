const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendEmail } = require('../config/email');
const { resumeDirectory } = require('../middleware/uploadMiddleware');

async function canManageApplication(user, application) {
  if (user.role === 'superadmin') return true;
  if (!['college', 'company'].includes(user.role)) return false;
  return Boolean(await Opportunity.exists({ _id: application.opportunityId, organizerId: user._id }));
}

async function getApplications(req, res) {
  try {
    const { status } = req.query;
    let filter = {};

    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.role === 'college' || req.user.role === 'company') {
      const myOpps = await Opportunity.find({ organizerId: req.user._id }).select('_id');
      filter.opportunityId = { $in: myOpps.map((o) => o._id) };
    }

    if (status && status !== 'all') filter.status = status;

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    const includeRecruiterNotes = req.user.role !== 'student';
    res.json({ success: true, applications: applications.map((a) => a.toPublicJSON({ includeRecruiterNotes })) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getApplicationById(req, res) {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    const canManage = await canManageApplication(req.user, app);
    if (!canManage && !app.studentId.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    res.json({ success: true, application: app.toPublicJSON({ includeRecruiterNotes: canManage }) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createApplication(req, res) {
  let storedPath;
  let application;
  try {
    const { opportunityId, fullName, email, phone, university, course, year, coverLetter, linkedin } = req.body;

    const opp = await Opportunity.findById(opportunityId);
    if (!opp) return res.status(404).json({ success: false, message: 'Opportunity not found' });
    if (opp.reviewStatus !== 'approved' || opp.status === 'closed') return res.status(400).json({ success: false, message: 'This opportunity is not open for applications' });
    if (new Date(opp.deadline) < new Date()) return res.status(400).json({ success: false, message: 'Application deadline has passed' });

    const existing = await Application.findOne({ opportunityId, studentId: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'You have already applied to this opportunity' });

    const student = await User.findById(req.user._id);
    let resumeFile = '';
    if (req.file) {
      await fs.mkdir(resumeDirectory, { recursive: true });
      resumeFile = `resume-${randomUUID()}${req.file.extension}`;
      storedPath = path.join(resumeDirectory, resumeFile);
      await fs.writeFile(storedPath, req.file.buffer, { flag: 'wx', mode: 0o600 });
    }

    application = await Application.create({
      opportunityId,
      studentId: req.user._id,
      status: 'applied',
      applicantDetails: {
        fullName: fullName || student?.name || req.user.name,
        email: email || student?.email || req.user.email,
        phone: phone || student?.phone || '',
        university: university || student?.collegeName || '',
        course: course || student?.degree || '',
        year: year || student?.semester || '',
        resume: resumeFile,
        coverLetter: coverLetter || '',
        linkedin: linkedin || student?.linkedin || '',
        skills: student?.skills || [], projects: student?.projects || [],
        internships: student?.internships || [], certifications: student?.certifications || [],
        bio: student?.bio || '', github: student?.github || '',
        portfolio: student?.portfolio || '', languages: student?.languages || [],
        cgpa: student?.cgpa || '',
      },
    });

    const organizer = await User.findById(opp.organizerId);
    if (organizer?.email) {
      sendEmail({
        to: organizer.email, subject: `New application: ${opp.title}`,
        text: `${req.user.name} applied to ${opp.title}.`,
      }).catch(() => console.error('Application email delivery failed'));
    }

    await Notification.create({
      recipientId: opp.organizerId, type: 'application', title: 'New application received',
      message: `${req.user.name} applied to ${opp.title}`, link: '/applications',
    });

    res.status(201).json({ success: true, message: 'Application submitted successfully', application: application.toPublicJSON() });
  } catch (error) {
    if (storedPath && !application && error.code !== 'EEXIST') await fs.rm(storedPath, { force: true }).catch(() => {});
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Already applied' });
    res.status(500).json({ success: false, message: error.message });
  }
}

async function downloadResume(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    const file = application?.applicantDetails?.resume || '';
    if (!/^resume-[a-f\d-]+\.(pdf|docx?)$/i.test(file) ||
        (!application.studentId.equals(req.user._id) && !(await canManageApplication(req.user, application)))) {
      return res.status(404).json({ success: false, message: 'Résumé not found' });
    }
    res.set('Cache-Control', 'private, no-store');
    return res.download(file, `resume${path.extname(file)}`, { root: resumeDirectory }, (error) => {
      if (!error) return;
      if (!res.headersSent && error.status === 404) return res.status(404).json({ success: false, message: 'Résumé not found' });
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

async function updateApplicationStatus(req, res) {
  try {
    const { status } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    if (!(await canManageApplication(req.user, app))) return res.status(403).json({ success: false, message: 'Not allowed' });
    if (!Application.schema.path('status').enumValues.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status' });
    }
    if (app.status === status) return res.json({ success: true, application: app.toPublicJSON({ includeRecruiterNotes: true }) });

    app.status = status;
    await app.save();

    const student = await User.findById(app.studentId);
    if (student?.email) {
      sendEmail({
        to: student.email, subject: 'Application status updated',
        text: `Your application status is now: ${status}`,
      }).catch(() => console.error('Application status email delivery failed'));
    }

    const opp = await Opportunity.findById(app.opportunityId);
    await Notification.create({
      recipientId: app.studentId, type: 'application', title: 'Application status updated',
      message: `Your application for ${opp?.title || 'an opportunity'} is now ${status}`, link: '/applications',
    });

    res.json({ success: true, message: 'Application status updated', application: app.toPublicJSON({ includeRecruiterNotes: true }) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteApplication(req, res) {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    const isOwner = app.studentId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'superadmin';
    if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });

    await app.deleteOne();
    res.json({ success: true, message: 'Application deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = { getApplications, getApplicationById, createApplication, downloadResume, updateApplicationStatus, deleteApplication };
