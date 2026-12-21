// app/dashboard/_member/MemberDashboard.jsx
import {
    DashboardFrame,
    DashboardHero,
    Slot,
    StatTileSkeleton,
} from "../_ui/primitives";
import {
    AccountCard,
    AccountSkeleton,
    ContractCard,
    ContractSkeleton,
    MemberProformasCard,
    MemberProformasSkeleton,
    MemberStat,
    ProfileInfoCard,
    ReceiptsCard,
    ReceiptsSkeleton,
    TasksPlaceholderCard,
} from "./MemberSections";

const HAS_BILLING_ROLES = new Set(["user"]);
const STATS = ["contract", "balance", "paid", "proformas"];

export default function MemberDashboard({ profile }) {
    const userId = profile.id;
    const hasBilling = HAS_BILLING_ROLES.has(profile.role);

    return (
        <DashboardFrame>
            <div className="col-span-12">
                <DashboardHero profile={profile} />
            </div>

            {hasBilling ? (
                <>
                    {STATS.map((kind) => (
                        <Slot
                            key={kind}
                            span="col-span-6 lg:col-span-3"
                            fallback={<StatTileSkeleton />}
                        >
                            <MemberStat
                                kind={kind}
                                userId={userId}
                            />
                        </Slot>
                    ))}

                    <Slot
                        span="col-span-12 lg:col-span-7"
                        fallback={<ContractSkeleton />}
                    >
                        <ContractCard userId={userId} />
                    </Slot>
                    <Slot
                        span="col-span-12 lg:col-span-5"
                        fallback={<AccountSkeleton />}
                    >
                        <AccountCard userId={userId} />
                    </Slot>

                    <Slot
                        span="col-span-12 md:col-span-6 lg:col-span-4"
                        fallback={<MemberProformasSkeleton />}
                    >
                        <MemberProformasCard userId={userId} />
                    </Slot>
                    <Slot
                        span="col-span-12 md:col-span-6 lg:col-span-4"
                        fallback={<ReceiptsSkeleton />}
                    >
                        <ReceiptsCard userId={userId} />
                    </Slot>
                    <div className="col-span-12 min-w-0 lg:col-span-4">
                        <ProfileInfoCard profile={profile} />
                    </div>
                </>
            ) : (
                <>
                    <div className="col-span-12 min-w-0 lg:col-span-7">
                        <ProfileInfoCard profile={profile} />
                    </div>
                    <div className="col-span-12 min-w-0 lg:col-span-5">
                        <TasksPlaceholderCard />
                    </div>
                </>
            )}
        </DashboardFrame>
    );
}
