const r = require(process.env.TARGET || "./results");
const teacher = { id: 7, role: "teacher" };
const good = { roll: "23-CYS-045", course: "CYS-301", sessional: 20, mid: 21, final: 44 };
let db, logger;
beforeEach(() => {
  db = { get: jest.fn().mockResolvedValue({ 1: 1 }), run: jest.fn().mockResolvedValue() };
  logger = { error: jest.fn(), warn: jest.fn() };
});
const save = (user, input) => r.saveResult(db, user, input, logger);

describe("security behaviour", () => {
  test("marks above the maximum are not saved", async () => {
    expect((await save(teacher, { ...good, final: 51 })).ok).toBe(false);
    expect(db.run).not.toHaveBeenCalled();
  });
  test("teacher of another course cannot save", async () => {
    db.get.mockResolvedValue(undefined);
    expect((await save(teacher, good)).error).toBe("Access denied.");
    expect(db.run).not.toHaveBeenCalled();
  });
  test("student cannot save", async () => {
    expect((await save({ id: 9, role: "student" }, good)).ok).toBe(false);
    expect(db.run).not.toHaveBeenCalled();
  });
  test("injection text never reaches the database", async () => {
    await save(teacher, { ...good, roll: "x' OR '1'='1" });
    expect(db.run).not.toHaveBeenCalled();
  });
  test("database details are hidden", async () => {
    db.run.mockRejectedValue(new Error("secret path"));
    const result = await save(teacher, good);
    expect(result.ok).toBe(false);
    expect(result.error).not.toContain("secret");
  });
});

if (!process.env.TARGET) describe("unit tests", () => {
  test("valid result is saved with total and grade", async () => {
    expect(await save(teacher, good)).toEqual({ ok: true, value: { total: 85, grade: "A" } });
    const [sql, values] = db.run.mock.calls[0];
    expect(sql).not.toContain("23-CYS-045");
    expect(values).toEqual(["23-CYS-045", "CYS-301", 20, 21, 44, 85, "A", 7]);
  });
  test.each([[0, "sessional", true], [25, "sessional", true], [25.5, "mid", false],
    [50, "final", true], [-1, "final", false], [12.3, "mid", false],
    ["20", "mid", false], [NaN, "mid", false]])(
    "mark %p (%s) ok = %p", (mark, part, ok) => {
      expect(r.validateMark(mark, part).ok).toBe(ok);
    });
  test.each([[100, "A"], [85, "A"], [84.5, "B"], [70, "B"], [60, "C"], [50, "D"], [49.5, "F"]])(
    "total %p gives %s", (total, grade) => expect(r.calculateGrade(total)).toBe(grade));
  test.each([-1, 101, "90"])("total %p throws", (t) => {
    expect(() => r.calculateGrade(t)).toThrow(RangeError);
  });
  test("course code is cleaned", () => {
    expect(r.validateCourseCode(" cys-301 ").value).toBe("CYS-301");
  });
  test.each([301, "CYS301"])("course code %p rejected", (c) => {
    expect(r.validateCourseCode(c).ok).toBe(false);
  });
  test.each([null, { role: "teacher" }, { id: 1, role: "admin" }, { id: 1, role: "toString" }])(
    "user %p has no permission", (u) => expect(r.hasPermission(u, "enterMarks")).toBe(false));
  test("missing input is refused", async () => {
    expect((await save(teacher, null)).ok).toBe(false);
  });
  test("student not enrolled is refused", async () => {
    db.get.mockResolvedValueOnce({ 1: 1 }).mockResolvedValueOnce(undefined);
    expect((await save(teacher, good)).error).toMatch(/not enrolled/);
    expect(db.run).not.toHaveBeenCalled();
  });
});
describe("Output Encoding", () => {
  test("HTML special characters are escaped", () => {
    expect(r.escapeHTML("<script>alert(1)</script>"))
      .toBe("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  test("student name is safely displayed", () => {
    expect(r.displayResult("<Salika>"))
      .toBe("<h2>Student Name: &lt;Salika&gt;</h2>");
  });
});
