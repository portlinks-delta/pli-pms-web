import LoginForm from "@/components/forms/AdminLoginForm";

const AdminLoginPage = async () => {
  return (
    <section className="flex justify-center h-[90vh] items-center max-w-md  mx-auto ">
      <LoginForm />
    </section>
  );
};

export default AdminLoginPage;
