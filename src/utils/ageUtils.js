export function calcAge(birthday) {
  if (!birthday) return null
  const today = new Date()
  const birth = new Date(birthday)
  if (isNaN(birth)) return null
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export function formatBirthday(birthday) {
  if (!birthday) return ''
  const d = new Date(birthday)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

// Returns true if likely post-menopausal (female, age ≥ 50)
export function isPostMenopausal(gender, age) {
  return gender === 'female' && age != null && age >= 50
}
