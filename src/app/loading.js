// app/dashboard/loading.jsx

import { Bone, DashboardFrame, HeroSkeleton, SkelCard, StatTileSkeleton } from "./dashboard/_ui/primitives";


export default function DashboardLoading() {
    return (
        <DashboardFrame>
            <div className="col-span-12">
                <HeroSkeleton />
            </div>
            {[0, 1, 2, 3].map((i) => (
                <div key={i} className="col-span-6 lg:col-span-3">
                    <StatTileSkeleton />
                </div>
            ))}
            <div className="col-span-12 lg:col-span-7">
                <SkelCard>
                    <Bone className="h-48 w-full rounded-xl" />
                </SkelCard>
            </div>
            <div className="col-span-12 lg:col-span-5">
                <SkelCard>
                    <Bone className="h-48 w-full rounded-xl" />
                </SkelCard>
            </div>
        </DashboardFrame>
    );
}
