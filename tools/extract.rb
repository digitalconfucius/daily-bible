# Run with ruby -Eutf-8. Reads local files only and writes to stdout.
require 'json'
require 'nokogiri'

mode, *paths = ARGV
case mode
when 'archive'
  abort 'Usage: extract.rb archive FILE_djvu.xml' unless paths.size == 1
  doc = Nokogiri::XML(File.read(paths.first)) { |cfg| cfg.strict.nonet }
  pages = doc.xpath('//OBJECT')
  abort 'No OBJECT elements. Expected Internet Archive DjVu XML.' if pages.empty?
  pages.each_with_index do |obj, leaf|
    lines = obj.xpath('.//LINE').map do |line|
      line.xpath('WORD').map(&:text).join(' ').gsub(/\s+/, ' ').strip
    end
    # Retain blank leaves to preserve numbering throughout the volume.
    puts JSON.generate(leaf: leaf, text: lines.join("\n"))
  end
when 'wiki'
  abort 'Usage: extract.rb wiki HTML_FILE [HTML_FILE ...]' if paths.empty?
  paths.each do |path|
    root = Nokogiri::HTML5.parse(File.read(path)).at('.mw-parser-output')
    abort "No Wikisource body in #{path}" unless root
    root.css('script,style,link,.ws-noexport,.pagenum,.mw-editsection,.mw-cite-backlink').remove
    root.css('br').each { |node| node.replace("\n") }
    root.css('i,em').each do |node|
      node.add_previous_sibling('*')
      node.add_next_sibling('*')
    end
    root.css('sup.reference').each do |node|
      key = node.text[/\d+/]
      abort "Review unnumbered reference in #{path}" unless key
      node.content = "[^#{key}]"
    end
    root.css('li[id^=cite_note]').each_with_index do |node, index|
      node.add_previous_sibling("\n[^#{index + 1}]: ")
    end
    root.css('p,h1,h2,h3,h4,li').each { |node| node.add_next_sibling("\n") }
    blocks = root.text.delete("\u200b\u00ad").tr("\u00a0", ' ').lines
                 .map { |line| line.strip.gsub(/\s+/, ' ') }.reject(&:empty?)
    abort "Empty Wikisource body in #{path}" if blocks.empty?
    puts JSON.generate(file: path, blocks: blocks)
  end
else
  abort 'Choose archive or wiki. See docs/book-transcription.md.'
end
