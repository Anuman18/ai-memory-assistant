function Header() {

  return (

    <div
      className="
        border-b
        border-slate-800
        pb-4
        mb-4
      "
    >

      <h1
        className="
          text-3xl
          font-bold
          text-white
        "
      >
        AI Memory Assistant
      </h1>

      <p
        className="
          text-slate-400
          mt-2
        "
      >
        Persistent Memory + PDF RAG + Streaming
      </p>

    </div>
  );
}

export default Header;