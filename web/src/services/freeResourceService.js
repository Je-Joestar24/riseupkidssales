import api from '../axios'

/**
 * Free Resources page. The list is public and carries no video link; one experience is returned only with the
 * device token from the email check (see experienceService.verifyExperienceEmail).
 *
 * @param {string} language - pt | es | en
 * @returns {Promise<{ success: boolean, data: Array<object> }>}
 */
export async function listFreeResources(language) {
  const response = await api.get('/free-resources', { params: { lang: language } })
  return response.data
}

/**
 * @param {string} uuid
 * @param {string} token
 * @param {string} language - pt | es | en
 * @returns {Promise<{ success: boolean, data: object }>}
 */
export async function openFreeResource(uuid, token, language) {
  const response = await api.post(`/free-resources/${encodeURIComponent(uuid)}`, { token, language })
  return response.data
}
