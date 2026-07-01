export function Header() {
  return (
    <header className="w-full bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <img src="/assets/logo.png" alt="Movon logo" className="h-8" />
        <select
          defaultValue="bm"
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700"
        >
          <option value="bm">Bahasa Melayu</option>
          <option value="en">English</option>
          <option value="zh">简体中文</option>
          <option value="ta">தமிழ்</option>
        </select>
      </div>
    </header>
  );
}
