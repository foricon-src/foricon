'use client';

import Code from 'Com/f-code';
import Link from 'next/link';

export default function PageClient() {
    return <>
        <h1>Basics</h1>
        <p>Let&apos;s get you started with the essentials of adding icons to your project. From choosing the right icon to customizing its style, here&apos;s everything you need to know to make Foricon work for you.</p>
        <h3>Adding Icons</h3>
        <p>Adding icons is simple with our dedicated <span className='small-code'>&lt;f-icon&gt;</span> tag. As an inline element, it fits naturally into your text and works beautifully alongside other content.</p>
        <p>Simply choose an icon, set its name using the <span className='small-code'>icon</span> attribute, and pick your preferred appearance with <span className='small-code'>i-s</span> (short for icon-style).</p>
        <Code>{`<f-icon icon='clone' i-s='outline'></f-icon>`}</Code>
        <h3>Families and Styles</h3>
        <p>Foricon comes with multiple icon families, each bringing its own personality and visual character to your project.</p>
        <div className='message info'>
            <p>Regular is the default icon family, so you don&apos;t need to specify it every time. For example, you can simply use <span className='small-code'>i-s=&apos;outline&apos;</span> instead of writing the full <span className='small-code'>i-s=&apos;regular/outline&apos;</span>.</p>
            <p>The same goes for Regular Solid: you can leave out the attribute altogether, or explicitly set <span className='small-code'>i-s=&apos;solid&apos;</span> or <span className='small-code'>i-s=&apos;regular/solid&apos;</span>. Whichever feels more convenient!</p>
        </div>
        <Code
            preview={
                <>
                    <f-icon icon='clone'></f-icon>
                    <f-icon icon='clone' i-s='solid'></f-icon>
                    <f-icon icon='clone' i-s='regular/solid'></f-icon>

                    <f-icon icon='clone' i-s='outline'></f-icon>
                    <f-icon icon='clone' i-s='regular/outline'></f-icon>

                    <f-icon icon='clone' i-s='duotone/solid'></f-icon>

                    <f-icon icon='clone' i-s='duotone/outline'></f-icon>
                </>
            }
        >{`<!--Regular Solid-->
<f-icon icon='clone'></f-icon>
<f-icon icon='clone' i-s='solid'></f-icon>
<f-icon icon='clone' i-s='regular/solid'></f-icon>

<!--Regular Outline-->
<f-icon icon='clone' i-s='outline'></f-icon>
<f-icon icon='clone' i-s='regular/outline'></f-icon>

<!--Duotone Solid-->
<f-icon icon='clone' i-s='duotone/solid'></f-icon>

<!--Duotone Outline-->
<f-icon icon='clone' i-s='duotone/outline'></f-icon>`}</Code>
        <h3>Other Ways to Add Icons</h3>
        <p>Looking for a different way to work with Foricon? No problem! Depending on your project or use case, you can also add icons using:</p>
        <ul className='list-layout'>
            <li>
                <Link href='/adding-icons/unicodes'>Use an icon&apos;s unicode value</Link>
            </li>
            <li>
                <Link href='/adding-icons/glyphs'>Use an icon&apos;s glyph</Link>
            </li>
        </ul>
    </>
}