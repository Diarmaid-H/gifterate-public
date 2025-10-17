interface QuestionnaireInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QuestionnaireInstructionsModal = ({
  isOpen,
  onClose,
}: QuestionnaireInstructionsModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 bg-[#00000088]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-lg p-8 sm:p-10 max-w-[92%] sm:max-w-[550px] w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-6 text-gray-500 hover:text-gray-700 text-5xl cursor-pointer"
        >
          ×
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-[#4e39d8] mb-4">
          How to Use the Questionnaire
        </h2>

        {/* Instructions */}
        <ul className="text-[#0a1931] space-y-3 leading-relaxed">
          <li>
            <span className="font-semibold">•</span> Answer the first three
            questions before you <span className="font-semibold">Submit</span>.
          </li>
          <li>
            <span className="font-semibold">•</span> For best results, answer
            more questions.
          </li>
          <li>
            <span className="font-semibold">•</span> You can skip any questions
            after the first three.
          </li>
          <li>
            <span className="font-semibold">•</span> Many questions allow
            multiple answers.
          </li>
          <li>
            <span className="font-semibold">•</span> When the purple bar is
            full, you’ve reached the max number of allowed answers.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default QuestionnaireInstructionsModal;
