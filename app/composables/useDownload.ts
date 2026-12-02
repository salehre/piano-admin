/** یک Blob رو با نام داده‌شده روی دستگاه کاربر ذخیره می‌کنه */
export function useDownload() {
  return function download(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }
}