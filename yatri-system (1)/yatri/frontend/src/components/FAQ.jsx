import { useState } from "react";
import { Plus, Minus } from "lucide-react";

function FAQ({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="faq-item">

      <button
        className="faq-question"
        onClick={() => setOpen(!open)}
      >
        <span>{question}</span>

        {open ? (
          <Minus size={20} />
        ) : (
          <Plus size={20} />
        )}
      </button>

      {open && (
        <div className="faq-answer">
          <p>{answer}</p>
        </div>
      )}

    </div>
  );
}

export default FAQ;