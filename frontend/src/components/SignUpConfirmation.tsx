const SignUpConfirmation = () => {
  return (
    <div className="w-full bg-white px-4 sm:px-12 py-10 rounded-3xl max-w-[500px] border-2 border-gray-100 shadow-lg">
      <h1 className="text-[#4e39d8] text-3xl font-semibold mb-4">
        Thank you for signing up!
      </h1>
      <p className="text-gray-600 text-lg">
        Please check your email to verify your account before logging in.
      </p>
    </div>
  );
};

export default SignUpConfirmation;
