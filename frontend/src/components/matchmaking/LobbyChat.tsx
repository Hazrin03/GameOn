export function LobbyChat() {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg h-full flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-semibold text-white">Lobby Chat</h3>
      </div>
      <div className="flex-1 p-4 text-center text-gray-500 flex items-center justify-center">
        <p>Chat coming soon (F04)</p>
      </div>
      <div className="p-4 border-t border-gray-700">
        <input disabled placeholder="Type a message..." className="w-full bg-gray-700 rounded px-3 py-2 text-sm cursor-not-allowed" />
      </div>
    </div>
  )
}
