const downloadDialog = document.querySelector('#download-dialog');
document.querySelectorAll('[data-platform]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('#download-status').textContent =
      button.dataset.platform + '版は一般公開の準備中です。配信開始後にこちらからダウンロードできます。';
    downloadDialog.showModal();
  });
});
