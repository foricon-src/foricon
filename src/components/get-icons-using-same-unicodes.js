// import { getDatabase, ref, get } from "firebase/database";

import { get, ref } from "firebase/database";
import { db } from "./firebase";

export default async function GetIconsByUnicode () {
    const snapshot = await get(ref(db, "iconsB2"));
    
    if (!snapshot.exists()) return {};
    
    const icons = snapshot.val();
    const result = {};
    
    for (const [iconName, iconData] of Object.entries(icons)) {
        const unicodes = iconData?.unicodes;
        
        if (!unicodes) continue;
        
        for (const [styleName, unicodeValue] of Object.entries(unicodes)) {
            if (!unicodeValue) continue;
            
            const layers = String(unicodeValue).split("|");
            
            layers.forEach((unicode, index) => {
                const key = unicode.trim();
                
                if (!key) return;
                
                if (!result[key]) {
                    result[key] = [];
                }
                
                const layer = index === 0 ? "primary" : "secondary";
                
                result[key].push(`${iconName}.${styleName}.${layer}`);
            });
        }
    }
    
    return Object.fromEntries(
        Object.entries(result).filter(([unicode, occurrences]) => {
            const uniqueIcons = new Set(
                occurrences.map((item) => item.split(".")[0])
            );
        
            return uniqueIcons.size >= 2;
        })
    );
}