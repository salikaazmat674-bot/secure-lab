// Scenario 3: secure examination result entry
const fail = (error) => ({ ok: false, error });
const pass = (value) => ({ ok: true, value });

const LIMITS = { sessional: 25, mid: 25, final: 50 };
const PERMISSIONS = { teacher: ["enterMarks"] };          // Least Privilege

function validateRollNo(roll) {                           // Input Validation
  if (typeof roll !== "string" || !/^\d{2}-(CYS|CS|SE)-\d{3}$/.test(roll)) {
    return fail("Use the roll number format 23-CYS-045.");
  }
  return pass(roll);
}

function validateCourseCode(code) {
  if (typeof code !== "string") return fail("Course code must be text.");
  const clean = code.trim().toUpperCase();                // Input Sanitization
  if (!/^[A-Z]{2,3}-\d{3}$/.test(clean)) return fail("Use the format CYS-301.");
  return pass(clean);
}

function validateMark(mark, part) {                       // whole or half marks
  const max = LIMITS[part];
  if (!Number.isFinite(mark) || mark < 0 || mark > max || !Number.isInteger(mark * 2)) {
    return fail(`${part} marks must be 0 to ${max}, in steps of 0.5.`);
  }
  return pass(mark);
}

function calculateGrade(total) {
  if (!Number.isFinite(total) || total < 0 || total > 100) {
    throw new RangeError("Total must be from 0 to 100.");
  }
  if (total >= 85) return "A";
  if (total >= 70) return "B";
  if (total >= 60) return "C";
  if (total >= 50) return "D";
  return "F";
}

function hasPermission(user, action) {                    // Fail-Safe Default
  return Boolean(user) && Number.isInteger(user.id) &&
    Object.hasOwn(PERMISSIONS, user.role) &&
    PERMISSIONS[user.role].includes(action);
}

// user must come from the server session, never from the form
async function saveResult(db, user, input, logger = console) {
  if (!hasPermission(user, "enterMarks")) return fail("Access denied.");
  if (input === null || typeof input !== "object") return fail("Result data is missing.");

  const checks = [
    validateRollNo(input.roll),
    validateCourseCode(input.course),
    validateMark(input.sessional, "sessional"),
    validateMark(input.mid, "mid"),
    validateMark(input.final, "final"),
  ];
  const bad = checks.find((check) => !check.ok);
  if (bad) return bad;
  const [roll, course, sessional, mid, final] = checks.map((check) => check.value);

  try {
    const owner = await db.get(                           // Parameterized Query
      "SELECT 1 FROM courses WHERE code = ? AND teacher_id = ?", [course, user.id]);
    if (!owner) {
      logger.warn("Denied marks change", { user: user.id, course });
      return fail("Access denied.");
    }
    const enrolled = await db.get(
      "SELECT 1 FROM enrollments WHERE roll = ? AND course = ?", [roll, course]);
    if (!enrolled) return fail("Student is not enrolled in this course.");

    const total = sessional + mid + final;                // calculated on server
    const grade = calculateGrade(total);
    await db.run(
      "INSERT INTO results (roll, course, sessional, mid, final, total, grade, changed_by) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (roll, course) DO UPDATE SET " +
      "sessional = excluded.sessional, mid = excluded.mid, final = excluded.final, " +
      "total = excluded.total, grade = excluded.grade, changed_by = excluded.changed_by",
      [roll, course, sessional, mid, final, total, grade, user.id]);
    return pass({ total, grade });
  } catch (err) {                                         // Secure Error Handling
    logger.error("saveResult failed:", err.message);
    return fail("Could not save the result. Try again later.");
  }
}

module.exports = {
  validateRollNo, validateCourseCode, validateMark,
  calculateGrade, hasPermission, saveResult,
};