export function countAttendees(rows) {
  let guests = 0;
  let companions = 0;
  for (const row of rows) {
    if (row.attendance !== "yes") continue;
    guests++;
    if (typeof row.companionName === "string" && row.companionName.trim()) companions++;
  }
  return { guests, companions, total: guests + companions };
}
