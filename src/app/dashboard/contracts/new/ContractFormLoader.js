// app/dashboard/contracts/new/ContractFormLoader.jsx
import { getUsers } from "@/_lib/services/profile-service";
import ContractForm from "./ContractForm";

export default async function ContractFormLoader() {
    const { users } = await getUsers({ page: 1, limit: 1000 });
    const onlyUsers = (users ?? []).filter((u) => u.role === "user");

    return <ContractForm users={onlyUsers} />;
}
