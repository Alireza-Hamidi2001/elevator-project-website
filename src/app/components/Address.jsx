import { SectionHeader } from "../(with-footer)/_about/page";
import { almarai, estedad } from "../_fonts/fonts";

function Address() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <iframe
                src="https://www.openstreetmap.org/export/embed?bbox=59.59693282842637%2C36.29773596159006%2C59.59992617368699%2C36.299024342535525&amp;layer=mapnik"
                className="mx-auto rounded-2xl w-full h-[20rem]"
            ></iframe>
            <SectionHeader
                title="آدرس دفتر مرکزی:"
                subtitle="خراسان رضوی، مشهد، خیابان صاحب الزمان، صاحب الزمان 15، مجتمع
                    سرمد، واحد 100 ، شرکت درخشان آبادیس آسانبر
            "
            />
            <small>
                <a className="bg-blue-500 px-4 py-1 rounded-sm" href="https://www.openstreetmap.org/#map=19/36.298380/59.598430">
                    نمایش کامل نقشه
                </a>
            </small>
        </div>
    );
}

export default Address;
