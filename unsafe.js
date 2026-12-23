// UNSAFE version, for comparison only
async function saveResult(db, user, input) {
  try {
    const total = input.sessional + input.mid + input.final;
    await db.run("INSERT INTO results (roll, course, total) VALUES ('" +
      input.roll + "', '" + input.course + "', " + total + ")");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.stack };
  }
}
module.exports = { saveResult };