export { studentService } from "./services/studentService";
export { useStudents, studentsQueryKey } from "./hooks/useStudents";
export { useCreateStudent } from "./hooks/useCreateStudent";
export { useBulkRegisterStudents } from "./hooks/useBulkRegisterStudents";
export { useResendStudentSetup } from "./hooks/useResendStudentSetup";
export { StudentManagement } from "./components/StudentManagement";
export type {
  StudentRow,
  GetStudentsParams,
  StudentsPage,
  BulkRegisterStudentsResponse,
  BulkStudentRegistrationResult,
} from "./types";
export { fullNameOf } from "./types";
