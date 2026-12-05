import { useState, useRef, useEffect } from 'react';
import './MyList.css';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';

const URL_REGEX = /https?:\/\/[^\s]+/g;
const FULL_URL_REGEX = /^https?:\/\/[^\s]+$/;

function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return;

    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
}

export default function MyList() {
    const [items, setItems] = useState(null);
    const itemRefs = useRef({});
    const initialTexts = useRef({});
    const [dragIndex, setDragIndex] = useState(null);
    const [saveButtonText, setSaveButtonText] = useState("opslaan");
    const [dirty, setDirty] = useState(false);

    useUnsavedWarning(dirty);

    useEffect(() => {
        fetch('/api/wishlist/get', { credentials: 'same-origin' })
            .then(res => res.ok ? res.json() : [])
            .then(entries => {
                if (Array.isArray(entries) && entries.length > 0) {
                    entries.forEach((text, i) => { initialTexts.current[i] = text; });
                    setItems(entries.map((_, i) => i));
                } else {
                    setItems([0]);
                }
            })
            .catch(() => setItems([0]));
    }, []);

    function markDirty() {
        setDirty(true);
        setSaveButtonText("opslaan");
    }

    function focusItem(id) {
        requestAnimationFrame(() => focusEnd(itemRefs.current[id]));
    }

    function moveItem(id, direction) {
        markDirty();
        setItems(prev => {
            const i = prev.indexOf(id);
            const j = i + direction;
            if (i === -1 || j < 0 || j >= prev.length) return prev;
            const next = [...prev];
            [next[i], next[j]] = [next[j], next[i]];
            return next;
        });
    }

    function handleKeyDown(id, e) {
        markDirty();
        if (e.nativeEvent.isComposing) return;
        const idx = items.indexOf(id);

        if (e.key === 'Enter') {
            e.preventDefault();
            const newId = Date.now();
            setItems(prev => {
                const i = prev.indexOf(id);
                const next = [...prev];
                next.splice(i + 1, 0, newId);
                return next;
            });
            focusItem(newId);
            return;
        }

        if (e.key === 'Backspace' && e.currentTarget.textContent === '' && items.length > 1) {
            e.preventDefault();
            const targetId = items[idx > 0 ? idx - 1 : 1];
            setItems(prev => prev.filter(i => i !== id));
            focusItem(targetId);
            return;
        }

        if (e.key === 'ArrowUp' && idx > 0) {
            e.preventDefault();
            focusItem(items[idx - 1]);
        } else if (e.key === 'ArrowDown' && idx < items.length - 1) {
            e.preventDefault();
            focusItem(items[idx + 1]);
        }
    }

    function handleDragStart(index) {
        return (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', '');
            setDragIndex(index);
        };
    }

    function handleDragOver(index) {
        return (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragIndex === null || dragIndex === index) return;
            markDirty();
            setItems(prev => {
                const next = [...prev];
                const [moved] = next.splice(dragIndex, 1);
                next.splice(index, 0, moved);
                return next;
            });
            setDragIndex(index);
        };
    }

    function handleDrop() {
        return (e) => {
            e.preventDefault();
            setDragIndex(null);
        };
    }

    function handleDragEnd() {
        setDragIndex(null);
    }

    function handleInput(e) {
        markDirty();
        const el = e.currentTarget;
        const { inputType, data } = e.nativeEvent;
        const finished = inputType === 'insertFromPaste' || (data && /\s/.test(data));
        linkify(el, { createNew: Boolean(finished) });
    }

    async function handleSave() {
        const entries = items
            .map(id => itemRefs.current[id]?.textContent ?? '')
            .filter(text => text.trim() !== '');

        const res = await fetch('/api/wishlist/post', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entries),
        });
        if (!res.ok) {
            console.error('Save failed:', res.status, await res.text());
        } else {
            setDirty(false);
            setSaveButtonText("opgeslagen ✓");
        }
    }

    if (items === null) return null;

    return (
        <div className='my-list'>
            <>
                <p>Hier kun je tekst en URL's achterlaten.</p>
                <WaCard className="my-list-card">
                    <p><i>Om een nieuw nummer toe te voegen, druk je op enter. Om een lege te verwijderen gebruik je backspace.</i></p>
                    <ol type="1">
                        {items.map((id, index) => (
                            <ListItem
                                key={id}
                                id={id}
                                index={index}
                                initialText={initialTexts.current[index] ?? ''}
                                isFirst={index === 0}
                                isLast={index === items.length - 1}
                                isDragging={dragIndex === index}
                                ref={el => { itemRefs.current[id] = el; }}
                                onKeyDown={e => handleKeyDown(id, e)}
                                onMoveUp={() => moveItem(id, -1)}
                                onMoveDown={() => moveItem(id, 1)}
                                onInput={handleInput}
                                onDragStart={handleDragStart(index)}
                                onDragOver={handleDragOver(index)}
                                onDrop={handleDrop(index)}
                                onDragEnd={handleDragEnd}
                            />
                        ))}
                    </ol>
                    <wa-divider></wa-divider>
                    <div className='save-area'>
                        <p><i>vergeet niet op te slaan!</i></p>
                        <div className='button-shizzel'>
                            <wa-button className="list-button" variant="neutral" pill size="s" onClick={handleSave}>
                                {saveButtonText}
                            </wa-button>
                        </div>
                    </div>

                </WaCard>
            </>
        </div>
    );
}

function ListItem({ id, index, initialText, isFirst, isLast, isDragging, onKeyDown, onMoveUp, onMoveDown, onInput, onDragStart, onDragOver, onDrop, onDragEnd, ref }) {
    const dragFromGrip = useRef(false);
    const liRef = useRef(null);
    const initialized = useRef(false);

    function setLiRef(el) {
        liRef.current = el;
        if (ref) ref(el);
        if (el && !initialized.current && initialText) {
            el.textContent = initialText;
            initialized.current = true;
        }
    }

    return (
        <div
            className={`list-item ${isDragging ? 'dragging' : ''}`}
            draggable
            onDragStart={(e) => {
                if (!dragFromGrip.current) {
                    e.preventDefault();
                    return;
                }
                onDragStart(e);
            }}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragEnd={() => {
                dragFromGrip.current = false;
                onDragEnd();
            }}
            onMouseDown={(e) => {
                if (e.target !== e.currentTarget) return;
                e.preventDefault();
                focusEnd(e.currentTarget.querySelector('li'));
            }}
        >
            <li
                ref={setLiRef}
                contentEditable={!isDragging}
                suppressContentEditableWarning
                spellCheck={false}
                onMouseDown={(e) => {
                    if (e.ctrlKey || e.metaKey) return;
                    if (document.activeElement === e.currentTarget) return;
                    e.preventDefault();
                    focusEnd(e.currentTarget);
                }}
                onFocus={(e) => {
                    focusEnd(e.currentTarget);
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Tab') linkify(e.currentTarget);
                    onKeyDown(e);
                }}
                onInput={onInput}
                onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData('text/plain').replace(/\s*\n+\s*/g, ' ');
                    document.execCommand('insertText', false, text);
                    linkify(e.currentTarget);
                }}
            />
            <div className='sort'>
                <wa-icon
                    className={`sort-btn ${isFirst ? 'disabled' : ''}`}
                    name="caret-up"
                    onClick={() => { if (!isFirst) onMoveUp(); }}
                ></wa-icon>
                <wa-icon
                    className={`sort-btn ${isLast ? 'disabled' : ''}`}
                    name="caret-down"
                    onClick={() => { if (!isLast) onMoveDown(); }}
                ></wa-icon>
            </div>
            <wa-icon
                name="grip-vertical"
                onMouseDown={() => { dragFromGrip.current = true; }}
            ></wa-icon>
        </div>
    );
}

function focusEnd(el) {
    if (!el) return;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

function getCaretOffset(el) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return null;
    const r = sel.getRangeAt(0);
    if (!el.contains(r.endContainer)) return null;
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(r.endContainer, r.endOffset);
    return pre.toString().length;
}

function setCaretOffset(el, offset) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let remaining = offset;
    let node;
    let lastNode = null;
    while ((node = walker.nextNode())) {
        lastNode = node;
        if (remaining <= node.length) {
            placeCaret(node, remaining);
            return;
        }
        remaining -= node.length;
    }
    if (lastNode) placeCaret(lastNode, lastNode.length);
}

function placeCaret(node, offset) {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

function unlinkBroken(el) {
    el.querySelectorAll('a').forEach(a => {
        const text = a.textContent;
        if (FULL_URL_REGEX.test(text)) {
            a.href = text;
        } else {
            a.replaceWith(document.createTextNode(text));
        }
    });
}

function linkify(el, { createNew = true } = {}) {
    const caret = getCaretOffset(el);

    unlinkBroken(el);
    el.normalize();

    if (createNew) {
        const textNodes = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => n.parentElement.closest('a')
                ? NodeFilter.FILTER_REJECT
                : NodeFilter.FILTER_ACCEPT,
        });
        let n;
        while ((n = walker.nextNode())) textNodes.push(n);

        textNodes.forEach(node => {
            const text = node.textContent;
            URL_REGEX.lastIndex = 0;
            if (!URL_REGEX.test(text)) return;

            const frag = document.createDocumentFragment();
            let last = 0;
            let m;
            URL_REGEX.lastIndex = 0;
            while ((m = URL_REGEX.exec(text)) !== null) {
                if (m.index > last) {
                    frag.appendChild(document.createTextNode(text.slice(last, m.index)));
                }
                const a = document.createElement('a');
                a.href = m[0];
                a.textContent = m[0];
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                frag.appendChild(a);
                last = m.index + m[0].length;
            }
            if (last < text.length) {
                frag.appendChild(document.createTextNode(text.slice(last)));
            }
            node.replaceWith(frag);
        });
    }

    if (caret !== null) setCaretOffset(el, caret);
}