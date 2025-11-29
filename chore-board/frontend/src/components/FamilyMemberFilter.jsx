export default function FamilyMemberFilter({ members, selectedMember, onSelectMember }) {
  return (
    <div className="mb-8 flex gap-3 flex-wrap items-center">
      {members.map(member => (
        <button
          key={member.id}
          onClick={() => onSelectMember(selectedMember === member.id ? null : member.id)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
            selectedMember === member.id
              ? 'text-white shadow-lg hover:shadow-xl scale-105'
              : 'bg-white text-gray-700 hover:bg-gray-50 border-2 shadow-md hover:shadow-lg hover:scale-105'
          }`}
          style={{
            backgroundColor: selectedMember === member.id ? member.color : undefined,
            borderColor: selectedMember === member.id ? 'transparent' : member.color
          }}
        >
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: member.color }}
          />
          {member.name}
        </button>
      ))}
    </div>
  )
}
