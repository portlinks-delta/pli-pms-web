import { API_URL } from "@/constants/url";

export const fetchDashboardStats = async (fy?: string) => {
    const url = fy ? `/api/dashboard/stats?fy=${fy}` : `/api/dashboard/stats`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    return res.json();
};