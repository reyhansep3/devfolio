const openInNewTab = (file) => {
  const url = new URL(file, document.baseURI).toString()
  window.open(url, '_blank', 'noopener,noreferrer')
}

export const seeCv = () => openInNewTab('CV-Reyhan-Septri-Asta.pdf')
export const seeResume = () => openInNewTab('Resume-Reyhan-Septri-Asta.pdf')
