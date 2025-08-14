// components/constants/menuItems.ts
import { Home, Settings, Dashboard, Person, Lock } from "@mui/icons-material";
import { ReactNode } from "react";

export type MenuItemType = {
    label: string;
    icon: ReactNode;
    route: string;
};

export type RoleBasedMenu = {
    [role: number]: MenuItemType[];
};

export const menuItems: RoleBasedMenu = {
    1: [
        { label: "Vendor", icon: <Person />, route: "/pages/vendor" },
        { label: "Customer", icon: <Person />, route: "/pages/customer" },
        { label: "Reedem", icon: <Person />, route: "/pages/Reedem" },
    ],
    2: [
        { label: "Vendor", icon: <Person />, route: "/pages/vendor" },
        { label: "Customer", icon: <Person />, route: "/pages/customer" },
        { label: "Reedem", icon: <Person />, route: "/pages/Reedem" },
    ],
    3: [
        { label: "Vendor", icon: <Person />, route: "/pages/vendor" },
        { label: "Customer", icon: <Person />, route: "/pages/customer" },
        { label: "Reedem", icon: <Person />, route: "/pages/Reedem" },
    ],
};
