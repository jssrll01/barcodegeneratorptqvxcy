let pending = null

export const setDraft = (draft) => {
  pending = draft
}
export const peekDraft = () => pending
export const clearDraft = () => {
  pending = null
}
