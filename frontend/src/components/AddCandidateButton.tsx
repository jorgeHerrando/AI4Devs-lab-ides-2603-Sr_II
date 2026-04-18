interface AddCandidateButtonProps {
  onClick: () => void;
}

export const AddCandidateButton = ({ onClick }: AddCandidateButtonProps) => {
  return (
    <button className="primary-button" type="button" onClick={onClick}>
      Add Candidate
    </button>
  );
};
