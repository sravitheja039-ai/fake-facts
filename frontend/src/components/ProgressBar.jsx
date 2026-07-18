function ProgressBar({ value, max }) {
  const percentage = Math.round((value / max) * 100);
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-800">
      <div
        className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default ProgressBar;
