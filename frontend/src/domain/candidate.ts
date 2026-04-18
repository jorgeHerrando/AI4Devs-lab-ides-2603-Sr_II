export interface CandidateFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
  cv: File | null;
}

export interface CandidateFieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  education?: string;
  workExperience?: string;
  cv?: string;
}

export interface CreatedCandidateResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  cvFilePath: string;
  createdAt: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

const hasAllowedFileExtension = (fileName: string): boolean => {
  const normalized = fileName.toLowerCase();
  return ALLOWED_EXTENSIONS.some((extension) => normalized.endsWith(extension));
};

export const validateCandidateForm = (
  values: CandidateFormValues,
): CandidateFieldErrors => {
  const errors: CandidateFieldErrors = {};

  if (!values.firstName.trim()) errors.firstName = 'First name is required.';
  if (!values.lastName.trim()) errors.lastName = 'Last name is required.';
  if (!values.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(values.email)) {
    errors.email = 'Email format is invalid.';
  }
  if (!values.phone.trim()) errors.phone = 'Phone is required.';
  if (!values.address.trim()) errors.address = 'Address is required.';
  if (!values.education.trim()) errors.education = 'Education is required.';
  if (!values.workExperience.trim()) {
    errors.workExperience = 'Work experience is required.';
  }
  if (!values.cv) {
    errors.cv = 'CV file is required.';
  } else if (!hasAllowedFileExtension(values.cv.name)) {
    errors.cv = 'CV must be a PDF or DOCX file.';
  }

  return errors;
};
