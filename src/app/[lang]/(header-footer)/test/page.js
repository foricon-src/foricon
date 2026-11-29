'use client';

import GetIconsByUnicode from "Com/get-icons-using-same-unicodes";

export default function Page() {
    return <>
        <button className="primary" onClick={async () => {
            let res= await GetIconsByUnicode();
            console.log(res);
        }}>Click</button>
    </>
}