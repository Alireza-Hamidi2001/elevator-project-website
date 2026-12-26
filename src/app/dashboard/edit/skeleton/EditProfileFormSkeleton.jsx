// app/dashboard/edit/skeleton/EditProfileFormSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function FieldSkeleton({
    labelWidth = 80,
    controlHeight = 40,
    isTextarea = false,
}) {
    return (
        <div className="flex flex-col gap-2">
            <Skeleton
                variant="text"
                width={labelWidth}
                height={14}
            />
            <Skeleton
                variant="rect"
                width="100%"
                height={isTextarea ? 96 : controlHeight}
                className="rounded-md"
            />
        </div>
    );
}

export default function EditProfileFormSkeleton() {
    return (
        <div className="mx-auto flex max-w-2xl flex-col gap-6">
            {/* آواتار */}
            <div className="my-4 flex flex-col items-center gap-3">
                <Skeleton
                    variant="circle"
                    width={96}
                    height={96}
                />
                <Skeleton
                    variant="text"
                    width={120}
                    height={12}
                />
            </div>

            {/* نام + نام خانوادگی */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldSkeleton labelWidth={50} />
                <FieldSkeleton labelWidth={90} />
            </div>

            {/* جنسیت */}
            <FieldSkeleton
                labelWidth={60}
                controlHeight={44}
            />

            {/* کد ملی + تلفن */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldSkeleton labelWidth={60} />
                <FieldSkeleton labelWidth={100} />
            </div>

            {/* شغل + ایمیل */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldSkeleton labelWidth={80} />
                <FieldSkeleton labelWidth={60} />
            </div>

            {/* آدرس — textarea */}
            <FieldSkeleton
                labelWidth={50}
                isTextarea
            />

            {/* دکمه ذخیره */}
            <Skeleton
                variant="rect"
                width={140}
                height={36}
                className="rounded-sm"
            />
        </div>
    );
}
