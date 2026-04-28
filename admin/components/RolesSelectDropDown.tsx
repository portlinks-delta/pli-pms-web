"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import getAllRoles from "@/service/role";
import { useQuery } from "@tanstack/react-query";

const RolesSelectDropDown = ({
  onChange,
  selectedRole,
}: {
  onChange: (value: string) => void;
  selectedRole: string;
}) => {
  const { data: rolesData } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getAllRoles({ currentPage: 1, limit: 100 }), // ✅ no filter
  });

  const allRoles = [{ _id: "clear", roleName: "All Roles" }, ...(rolesData?.roles || [])];
  return (
    <Combobox
      items={allRoles}
      value={selectedRole}                     // ✅ controlled value
      onValueChange={(value) => onChange(value as string)}
    >
      <ComboboxInput placeholder="Select Role" className="w-[150px]" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item._id} value={item.roleName}>
              {item.roleName}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export default RolesSelectDropDown;