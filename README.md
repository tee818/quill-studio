<img src="plume-192.png" width="96" alt="Quill Studio logo: a red plume with a cut nib">

# Quill Studio

A page for your own manuscript. Highlight a passage and ask for a metaphor, a description, a rewrite in your style, or anything in your own words. Stand at the end of a page and carry on. Answers wait beside the text, and nothing goes in until you put it in.

- It opens on your documents. New blank page puts you on an empty page with the cursor ready.
- "Samples of your writing" holds your own finished pages, and only those. They are the voice for writing on, rewriting and chat, and the writing screen always says which ones a document follows. "Notes about style", in the menu, is where you say things about style or describe one. Those go along beside the samples, and the samples lead. Put in as many samples as you like, many files at once. Each one says how much of it goes with an ask, a long one goes as whole passages from its start, its middle and its end, and with "All of it" you're asked first when a model can't hold everything.
- Your writing, samples, notes and keys stay in your browser. Each ask goes straight from the browser to the model company you choose.
- Saving only ever adds. Every earlier version of a page can be opened and brought back.
- "What goes with this" shows an ask before it is sent, and "What was sent" shows the exact words afterwards.
- When it is opened on the same site as Bloodink, it can read Bloodink's samples, story bible, keys and models. It never writes there.
- Looks, backdrops and pictures are yours to set. Pictures are kept in the browser's own database and go into "save a whole copy". A writing model only sees one when you show it, with Show it something.
- The picture room makes images through an OpenRouter key, shows a price before each one, and keeps every result. Whether OpenRouter answers picture requests straight from a web page has not been tried yet.
- Export all, on the first screen and in the menu, makes one zip in the browser: pieces as Word files, everything else as readable text, the pictures, and one file the studio can bring back in. Keys are never in it. "Bring a copy in" takes the zip whole and only adds.
- The skills shelf starts empty and stays that way until you add one. So does the prompts shelf. Prompts can be pasted, opened from a file, or picked from the ones Bloodink holds, each read whole first. What comes in is a separate copy, off until you switch it on.
- The model picker sits at the top of the page. Shortcuts beside it opens a row of buttons you choose. "Web search" sends the words you typed to a small searching model through an OpenRouter key, and shows what it found and what it cost.
- Models you run yourself come from Bloodink's list on the same device, or from a setup code pasted under Keys. The code stays in the browser and is never in an export. Asking one wakes its machine, so only an ask you make does that.
- The cast shelf starts empty. Characters you add there can talk with each other in one room, and it stops at the number of turns you set.
- Live talk listens, answers out loud and keeps every word in the chat. It pauses when you leave the tab.
- Your journal can be read and searched here from Bloodink, and a day or a few lines of it brought along. Writing in it stays in Bloodink.
- Files come in as Word, PDF, text, Markdown, rich text, web pages and a few plain kinds. Whatever a file holds that can't come along is named. PDFs are read with Mozilla's pdf.js, kept in `js/pdf` with its license.
- Nothing is shortened on saving. Where an ask is too long to send whole, it says what stays behind and lets you choose.

There is nothing to build: serve the folder as it is. Each file in `test` except `run.mjs` runs on its own with `node`, and checks the app against a stand-in model (they need `jsdom` and `fake-indexeddb`).
