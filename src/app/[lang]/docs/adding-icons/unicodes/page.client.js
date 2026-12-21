'use client';

import Code from 'Com/f-code';
import Img from 'Com/img';
import image from 'Pub/unicodes.png';

export default function PageClient() {
    return <>
        <h1>Adding Icons Using Unicodes</h1>
        <p>You can also render icons directly with their unicode values. Wrap them within <span className='small-code'>&#x</span> and <span className='small-code'>;</span>. If you&apos;re not using <span className='small-code'>&lt;f-icon&gt;</span>, remember to apply <span className='small-code'>font-family: &apos;Foricon Beta&apos;</span>.</p>
        <Code preview={
            <>
                <f-icon>&#xe13d; &#xe199; &#xe232;</f-icon>
                <span style={{ fontFamily: 'Foricon Beta' }}>&#xe13d; &#xe199; &#xe232;</span>
            </>
        }>{`<f-icon>&#xe13d; &#xe199; &#xe232;</f-icon>
<span style='font-family: "Foricon Beta"'>&#xe13d; &#xe199; &#xe232;</span>`}</Code>
        <h3>Where to Find Unicodes?</h3>
        <p>Browse for any icon in the library - its unicode will appear in the right-hand panel, ready for copy-paste use.</p>
        <Img src={image} className='image'/>
    </>
}