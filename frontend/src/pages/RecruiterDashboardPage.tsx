import { useState } from 'react';
import { AddCandidateButton } from '../components/AddCandidateButton';
import { CandidateForm } from '../components/CandidateForm';
import { useCreateCandidate } from '../hooks/useCreateCandidate';

export const RecruiterDashboardPage = () => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const { isLoading, errorMessage, createdCandidate, createCandidate, resetStatus } =
    useCreateCandidate();

  const handleShowForm = () => {
    setIsFormVisible(true);
    resetStatus();
  };

  return (
    <main className="dashboard">
      <section className="dashboard-header">
        <h1>Recruiter Dashboard</h1>
        <p className="help-text">
          Manage candidate records and keep your selection process organized.
        </p>
        {!isFormVisible && <AddCandidateButton onClick={handleShowForm} />}
      </section>

      {isFormVisible && (
        <section className="dashboard-panel">
          <CandidateForm onSubmit={createCandidate} isSubmitting={isLoading} />
        </section>
      )}

      {createdCandidate && (
        <section className="feedback-success" role="status">
          Candidate {createdCandidate.firstName} {createdCandidate.lastName} has been
          added successfully.
          {createdCandidate.cvFilePath.startsWith('/files/') && (
            <>
              {' '}
              <a href={createdCandidate.cvFilePath}>Open stored PDF</a>
            </>
          )}
        </section>
      )}

      {errorMessage && (
        <section className="feedback-error" role="alert">
          {errorMessage}
        </section>
      )}
    </main>
  );
};
