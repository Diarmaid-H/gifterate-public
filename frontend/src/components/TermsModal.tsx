import React from "react";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Terms & Conditions"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000084] bg-opacity-50 shadow-lg"
    >
      <div className="bg-white rounded-xl w-[90%] max-w-2xl max-h-[80%] px-10 overflow-hidden shadow-lg">
        <div className="flex justify-between items-center mt-6 mb-4 text-gray-700">
          <div>
            <h1 className="text-xl font-bold">Gifterate Terms & Conditions</h1>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-3xl leading-none font-bold cursor-pointer transform scale-[1.8]"
          >
            &times;
          </button>
        </div>

        <div
          className="px-6 py-4 mb-10 overflow-y-auto"
          style={{ maxHeight: "calc(80vh - 64px)" }}
        >
          <div className="space-y-4 text-gray-700 text-sm leading-relaxed mb-10">
            {/* <h1 className="text-xl font-bold">Gifterate Terms & Conditions</h1> */}
            <h2 className="text-lg font-semibold text-[#4e39d8]">
              1. Introduction
            </h2>
            <p>
              Welcome to Gifterate! By creating an account, you agree to these
              Terms & Conditions, which explain how we collect, use, and protect
              your personal information.
            </p>
            <p>
              We care about your privacy and comply with the General Data
              Protection Regulation (GDPR).
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              2. What Personal Data We Collect
            </h2>
            <p>
              When you sign up for Gifterate, we collect the following
              information:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                <strong>Your Name</strong> – so we can personalize your
                experience.
              </li>
              <li>
                <strong>Your Email Address</strong> – so you can log in and
                receive important updates.
              </li>
              <li>
                <strong>Your Password</strong> – to keep your account secure.
              </li>
              <li>
                <strong>Your Answers to Our Questionnaire</strong> – so we can
                recommend great gift ideas tailored to you.
              </li>
              <li>
                <strong>IP Address and Device Info</strong> – to protect your
                account and prevent misuse.
              </li>
            </ul>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              3. How We Use Your Data
            </h2>
            <p>We use your data to:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Create and manage your account.</li>
              <li>Provide personalized gift recommendations.</li>
              <li>
                Communicate with you about your account (like password resets).
              </li>
              <li>
                Improve Gifterate by analyzing how people use our platform.
              </li>
            </ul>

            <h3 className="text-md font-semibold mt-3 text-[#4e39d8]">
              About Data Sharing and Analysis
            </h3>
            <p>
              We will never sell or share your personal information (like your
              name, email address, or individual answers) with third parties for
              marketing or advertising.
            </p>
            <p>
              However, we may look at overall patterns in how people use
              Gifterate — for example:
            </p>
            <blockquote className="pl-4 border-l-4 border-[#4e39d8] italic text-gray-600">
              “25% of users in their 30s are interested in tech gifts.”
            </blockquote>
            <p>
              This analysis is done using{" "}
              <strong>anonymized and aggregated data</strong>, which means:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                Your personal details (like your name, email, and individual
                answers) are removed.
              </li>
              <li>The information cannot be traced back to you.</li>
            </ul>
            <p>
              We may use these anonymous insights to improve Gifterate or share
              them with trusted partners (for example, to understand gift-buying
              trends), but{" "}
              <strong>you will never be personally identified</strong>.
            </p>

            <h3 className="text-md font-semibold mt-3 text-[#4e39d8]">
              Your Password
            </h3>
            <p>
              For your security, we never store your password in a readable
              format. When you create an account, your password is immediately
              turned into a secure, scrambled code (this process is called
              “hashing”) before it is saved.
            </p>
            <p>
              This means we never see or know your password, and even our team
              cannot access it.
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              4. How We Protect Your Data
            </h2>
            <p>
              Your data is stored securely on servers in The EU. We use modern
              security measures to protect your information from unauthorized
              access.
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              5. Your Rights (GDPR)
            </h2>
            <p>You have the right to:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                <strong>See</strong> what personal data we hold about you.
              </li>
              <li>
                <strong>Correct</strong> any mistakes in your information.
              </li>
              <li>
                <strong>Delete</strong> your account and all associated data.
              </li>
              <li>
                <strong>Restrict</strong> or object to certain uses of your
                data.
              </li>
            </ul>
            <p>
              To exercise any of these rights, email us at:{" "}
              <strong>support@gifterate.com</strong>
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              6. Data Retention
            </h2>
            <p>
              We keep your data only as long as your account is active. If you
              delete your account, your personal data will be permanently
              removed within 10 days, except where we are legally required to
              keep it.
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              7. Changes to These Terms
            </h2>
            <p>
              If we make significant changes to these Terms, we will let you
              know by email.
            </p>

            <h2 className="text-lg font-semibold text-[#4e39d8]">
              8. Contact Us
            </h2>
            <p>
              If you have questions about these Terms or how we protect your
              data, email us at:
              <strong> support@gifterate.com</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
