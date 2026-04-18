import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  CandidateFieldErrors,
  CandidateFormValues,
  validateCandidateForm,
} from '../domain/candidate';

interface CandidateFormProps {
  onSubmit: (formData: FormData) => Promise<void>;
  isSubmitting: boolean;
}

const initialValues: CandidateFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: '',
  workExperience: '',
  cv: null,
};

export const CandidateForm = ({ onSubmit, isSubmitting }: CandidateFormProps) => {
  const [values, setValues] = useState<CandidateFormValues>(initialValues);
  const [errors, setErrors] = useState<CandidateFieldErrors>({});

  const hasErrors = useMemo(
    () => Object.values(errors).some((value) => Boolean(value)),
    [errors],
  );

  const updateField = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  const updateFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setValues((previous) => ({ ...previous, cv: file }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateCandidateForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const formData = new FormData();
    formData.append('firstName', values.firstName.trim());
    formData.append('lastName', values.lastName.trim());
    formData.append('email', values.email.trim());
    formData.append('phone', values.phone.trim());
    formData.append('address', values.address.trim());
    formData.append('education', values.education.trim());
    formData.append('workExperience', values.workExperience.trim());
    if (values.cv) {
      formData.append('cv', values.cv);
    }

    await onSubmit(formData);
  };

  return (
    <form className="candidate-form" onSubmit={handleSubmit} noValidate>
      <h2>Add Candidate</h2>
      <p className="help-text">
        Fill all required fields to register a candidate in the ATS.
      </p>

      {hasErrors && (
        <p className="error-summary" role="alert">
          Please review the highlighted fields.
        </p>
      )}

      <label htmlFor="firstName">First Name</label>
      <input
        id="firstName"
        name="firstName"
        type="text"
        value={values.firstName}
        onChange={updateField}
        aria-invalid={Boolean(errors.firstName)}
      />
      {errors.firstName && <span className="field-error">{errors.firstName}</span>}

      <label htmlFor="lastName">Last Name</label>
      <input
        id="lastName"
        name="lastName"
        type="text"
        value={values.lastName}
        onChange={updateField}
        aria-invalid={Boolean(errors.lastName)}
      />
      {errors.lastName && <span className="field-error">{errors.lastName}</span>}

      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        value={values.email}
        onChange={updateField}
        aria-invalid={Boolean(errors.email)}
      />
      {errors.email && <span className="field-error">{errors.email}</span>}

      <label htmlFor="phone">Phone</label>
      <input
        id="phone"
        name="phone"
        type="text"
        value={values.phone}
        onChange={updateField}
        aria-invalid={Boolean(errors.phone)}
      />
      {errors.phone && <span className="field-error">{errors.phone}</span>}

      <label htmlFor="address">Address</label>
      <input
        id="address"
        name="address"
        type="text"
        value={values.address}
        onChange={updateField}
        aria-invalid={Boolean(errors.address)}
      />
      {errors.address && <span className="field-error">{errors.address}</span>}

      <label htmlFor="education">Education</label>
      <textarea
        id="education"
        name="education"
        value={values.education}
        onChange={updateField}
        aria-invalid={Boolean(errors.education)}
      />
      {errors.education && <span className="field-error">{errors.education}</span>}

      <label htmlFor="workExperience">Work Experience</label>
      <textarea
        id="workExperience"
        name="workExperience"
        value={values.workExperience}
        onChange={updateField}
        aria-invalid={Boolean(errors.workExperience)}
      />
      {errors.workExperience && (
        <span className="field-error">{errors.workExperience}</span>
      )}

      <label htmlFor="cv">CV (PDF or DOCX)</label>
      <input
        id="cv"
        name="cv"
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={updateFile}
        aria-invalid={Boolean(errors.cv)}
      />
      {errors.cv && <span className="field-error">{errors.cv}</span>}

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving candidate...' : 'Save candidate'}
      </button>
    </form>
  );
};
