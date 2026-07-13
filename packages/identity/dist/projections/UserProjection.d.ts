export interface UserProjection {
    readonly id: string;
    readonly tenantId: string;
    readonly displayName: string;
    readonly phone: string;
    readonly roleName: string;
    readonly isActive: boolean;
    readonly lastLoginAt: number | null;
    readonly createdAt: number;
    readonly updatedAt: number;
}
