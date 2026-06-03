function Sidebar({
  conversations,
  loadMessages,
  setConversationId,
  setChat,
  token,
  setToken
}) {

  return (

    <div
      className="
        w-[300px]
        bg-slate-950
        p-5
        border-r
        border-slate-800
        flex
        flex-col
      "
    >

      <h1
        className="
          text-2xl
          font-bold
          text-white
          mb-5
        "
      >
        AI Assistant
      </h1>

      <input
        placeholder="Paste JWT Token"
        value={token}
        onChange={(e) =>
          setToken(e.target.value)
        }
        className="
          p-3
          rounded-lg
          bg-slate-800
          text-white
          outline-none
          mb-4
        "
      />

      <button
        onClick={() => {

          setConversationId(
            crypto.randomUUID()
          );

          setChat([]);

        }}
        className="
          bg-blue-600
          hover:bg-blue-700
          text-white
          p-3
          rounded-lg
          mb-5
          transition
        "
      >
        + New Chat
      </button>

      <div
        className="
          flex-1
          overflow-y-auto
        "
      >

        {conversations.map((convo) => (

          <div
            key={convo.id}
            onClick={() =>
              loadMessages(convo.id)
            }
            className="
              bg-slate-800
              hover:bg-slate-700
              text-white
              p-3
              rounded-lg
              mb-3
              cursor-pointer
              transition
            "
          >

            {convo.title}

          </div>

        ))}

      </div>

    </div>
  );
}

export default Sidebar;