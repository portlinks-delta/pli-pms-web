"use client";
import RoleTable from "@/components/RoleTable";
import AddRolesForm from "@/components/forms/AddRolesForm";
import getAllRoles from "@/service/role";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const RolesMasterPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const limit = 10;
  const { data: roles } = useQuery({
    queryKey: ["roles", currentPage],
    queryFn: () => getAllRoles({ page: currentPage, limit }),
    staleTime: 0,
  });
  const totalPages = Math.ceil(totalItems / limit);
  const rolesData = roles?.roles || [];

  const filteredRoles = useMemo(() => {
    return rolesData.filter((role: any) =>
      role.roleName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.roleDescription?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rolesData, searchTerm]);

  return (
    <section className="mx-auto space-y-6 animate-in fade-in duration-500 py-6">
      <div className="flex md:flex-row flex-col justify-between md:items-center items-start gap-4 px-4 md:px-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Roles Master</h1>
          <p className="text-sm text-muted-foreground">
            Manage user roles and permissions within the application.
          </p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search roles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <AddRolesForm />
        </div>
      </div>
      <div>
        <RoleTable
          roles={filteredRoles}
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </section>
  );
};

export default RolesMasterPage;
