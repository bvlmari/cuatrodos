export default function ConfirmModal({ postName, onConfirm, onCancel } : { postName: string, onConfirm: () => void, onCancel: () => void }) {
  return (
    <div className="fixed left-1/2 top-8 -translate-x-1/2 z-50 w-full flex justify-center">
      <div className="flex bg-white dark:bg-black dark:border-red-500 dark:border-1 p-8 rounded shadow-lg max-w-sm w-full">
        <h2>¿Seguro que quieres descansar <b>{postName}</b>?</h2>
        <div className="flex gap-4 mt-4">
          <button onClick={onConfirm}>Si</button>
          <button onClick={onCancel}>No</button>
        </div>
      </div>
    </div>
  );
}