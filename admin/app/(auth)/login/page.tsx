import UserLoginForm from "@/components/forms/UserLoginForm";

const LoginPage = async () => {
  return (
    <section className="flex justify-center h-[90vh] items-center max-w-md  mx-auto ">
      <UserLoginForm />
    </section>
  );
};

export default LoginPage;
