// This file is intentionally commented out per request.
// All API calls are now done directly with axios inside the components.
// Leaving this placeholder to avoid broken imports if any exist.
/*
import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('TeacherID')}`, 'Content-Type': 'application/json' },
});

const getStudentAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('StudentToken')}`, 'Content-Type': 'application/json' },
});

export const courseAPI = { };
export const studentCourseAPI = { };
export default { };
*/
