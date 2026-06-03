function ChatInput({

    
  message,
  setMessage,
  sendMessage,
  loading
  
}) {

  return (

    <div
      className="
        flex
        gap-3
      "
    >

      <input

      onKeyDown={(e) => {

  if (e.key === "Enter") {

    sendMessage();

  }

}}
        type="text"
        value={message}
        onChange={(e) =>
          setMessage(e.target.value)
        }

        placeholder="Ask something..."
        className="
          flex-1
          p-4
          rounded-xl
          bg-slate-800
          text-white
          outline-none
        "
      />

      <button
        onClick={sendMessage}
        disabled={loading}
        className="
          bg-blue-600
          hover:bg-blue-700
          px-6
          rounded-xl
          text-white
          transition
        "
      >
        Send
      </button>

    </div>
  );
}

export default ChatInput;