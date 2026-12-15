const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendEmail } = require('../config/email');

async function scheduleInterview(req, res) {
  try {
    const { applicationId, opportunityId, studentId, scheduledAt, interviewType, meetingLink, interviewerName, notes } = req.body;

    const scheduledDate = new Date(scheduledAt);
    if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
      return res.status(400).json({ success: false, message: 'Choose a future interview time' });
    }
    const app = applicationId ? await Application.findById(applicationId) : null;
    if (applicationId && !app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (app && ((studentId && !app.studentId.equals(studentId)) || (opportunityId && !app.opportunityId.equals(opportunityId)))) {
      return res.status(400).json({ success: false, message: 'Candidate and opportunity must match the application' });
    }
    const jobId = app?.opportunityId || opportunityId;
    const filter = { _id: jobId };
    if (req.user.role !== 'superadmin') filter.organizerId = req.user._id;
    const opportunity = jobId ? await Opportunity.findOne(filter) : null;
    if (jobId && !opportunity) return res.status(404).json({ success: false, message: 'Opportunity not found' });

    const student = await User.findOne({
      _id: app?.studentId || studentId, role: 'student', isActive: true,
      ...(app ? {} : { recruiterVisible: true }),
    });
    if (!student) return res.status(404).json({ success: false, message: 'Student candidate not found' });
    const jobTitle = opportunity?.title || (typeof req.body.jobTitle === 'string' && req.body.jobTitle.trim().slice(0, 120)) || 'Position';

    const interview = await Interview.create({
      opportunityId: opportunity?._id || null,
      applicationId: app?._id || null,
      studentId: student._id,
      companyId: req.user._id,
      companyName: req.user.name,
      studentName: student.name,
      jobTitle,
      scheduledAt: scheduledDate,
      interviewType: interviewType || 'technical',
      meetingLink: meetingLink || '',
      interviewerName: interviewerName || req.user.name,
      notes: notes || '',
      status: 'scheduled',
    });

    if (app) {
      app.status = 'interview';
      await app.save();
    }

    // Notify student
    await Notification.create({
      recipientId: student._id,
      type: 'interview',
      title: 'Interview Scheduled!',
      message: `${req.user.name} scheduled a ${interviewType || 'technical'} interview for ${jobTitle} on ${new Date(scheduledAt).toLocaleString()}`,
      link: '/student/interviews',
    });

    if (student.email) {
      sendEmail({
        to: student.email,
        subject: `Interview Scheduled with ${req.user.name}`,
        text: `Hi ${student.name}, your ${interviewType} interview for ${jobTitle} with ${req.user.name} is scheduled on ${new Date(scheduledAt).toLocaleString()}. Meeting link: ${meetingLink || 'Will be shared soon'}.`,
      }).catch(() => console.error('Interview email delivery failed'));
    }

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      interview: interview.toPublicJSON(),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getInterviews(req, res) {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.role === 'company') {
      filter.companyId = req.user._id;
    }

    const interviews = await Interview.find(filter).sort({ scheduledAt: 1 });
    res.json({
      success: true,
      interviews: interviews.map(i => i.toPublicJSON()),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateInterviewStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, meetingLink, notes, scheduledAt } = req.body;

    const interview = await Interview.findById(id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    if (interview.companyId.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this interview' });
    }

    if (status) interview.status = status;
    if (meetingLink !== undefined) interview.meetingLink = meetingLink;
    if (notes !== undefined) interview.notes = notes;
    if (scheduledAt) interview.scheduledAt = new Date(scheduledAt);

    await interview.save();

    // Notify student of update
    await Notification.create({
      recipientId: interview.studentId,
      type: 'interview',
      title: 'Interview Status Update',
      message: `Your interview with ${interview.companyName} for ${interview.jobTitle} is now ${interview.status}`,
      link: '/student/interviews',
    });

    res.json({ success: true, message: 'Interview updated', interview: interview.toPublicJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteInterview(req, res) {
  try {
    const { id } = req.params;
    const interview = await Interview.findById(id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    if (interview.companyId.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await interview.deleteOne();
    res.json({ success: true, message: 'Interview deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  scheduleInterview,
  getInterviews,
  updateInterviewStatus,
  deleteInterview,
};
