import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import TodoList from '../components/TodoList';
import '../styles/ai.css';

export default function TodoPage() {
  return (
    <AppLayout>
      <div className="container-fluid px-3">
        <PageHeading title="My tasks" description="Keep track of the next steps in your applications and career plans." />
        <div className="row">
          <div className="col-12 col-lg-8">
            <TodoList />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
