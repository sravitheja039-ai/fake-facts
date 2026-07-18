const topics = ["Health", "Politics", "Technology", "Climate", "Sports", "Science", "Finance", "Entertainment"];

function TopicSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {topics.map((topic) => {
        const active = value === topic;
        return (
          <button
            type="button"
            key={topic}
            onClick={() => onChange(topic)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
              active
                ? "border-violet-500 bg-violet-500/20 text-violet-200"
                : "border-gray-700 bg-gray-800 text-gray-300 hover:border-violet-500 hover:text-violet-200"
            }`}
          >
            {topic}
          </button>
        );
      })}
    </div>
  );
}

export default TopicSelector;
