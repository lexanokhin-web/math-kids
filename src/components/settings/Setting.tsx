import type { ReactNode } from 'react';
import { addTexts } from '../../i18n/language';
import settingsTexts from '../../i18n/texts/settings.json';
import { Both } from '../../i18n/Translation';

addTexts(settingsTexts);

interface SettingProps {
    title: string;
    desc?: string;
    /** On the page for parents the title is translated too, for children one line of help is enough */
    both?: boolean;
    children?: ReactNode;
}

const Setting = ({ title, desc, both = !desc, children }: SettingProps) => (
    <section className="panel">
        <h2>{both ? <Both>{title}</Both> : title}</h2>
        {desc && <p className="panel-desc"><Both>{desc}</Both></p>}
        {children}
    </section>
);

export default Setting;
