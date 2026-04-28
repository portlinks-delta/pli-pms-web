import UserLoginForm from "@/components/forms/UserLoginForm";

const LoginPage = async () => {
  return (
    <section className="h-[90vh] flex items-center justify-center px-4">
      <div className="w-full max-w-lg mx-auto flex justify-center">
        <UserLoginForm />
      </div>
    </section>
  );
};

export default LoginPage;
