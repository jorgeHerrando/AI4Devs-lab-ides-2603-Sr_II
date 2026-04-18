export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
}

export interface Candidate extends CandidateInput {
  id: number;
  cvFileName: string;
  cvFilePath: string;
  createdAt: Date;
  updatedAt: Date;
}
