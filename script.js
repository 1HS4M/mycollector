document.addEventListener('DOMContentLoaded', function() {
    const searchBtn = document.getElementById('searchBtn');
    const exportBtn = document.getElementById('exportBtn');
    const targetsInput = document.getElementById('targets');
    const resultsContainer = document.getElementById('resultsContainer');
    const instructions = document.getElementById('instructions');
    
    searchBtn.addEventListener('click', generateSearches);
    exportBtn.addEventListener('click', exportResults);
    
    function generateSearches() {
        const targets = targetsInput.value.trim().split('\n').filter(t => t.trim());
        if (targets.length === 0) {
            alert('Please enter at least one name or email address');
            return;
        }
        
        // Hide instructions
        instructions.style.display = 'none';
        
        // Clear previous results
        resultsContainer.innerHTML = '<p>Generating search queries...</p>';
        
        // Process each target
        setTimeout(() => {
            displaySearchLinks(targets);
        }, 500);
    }
    
    function displaySearchLinks(targets) {
        resultsContainer.innerHTML = '';
        
        targets.forEach(target => {
            const searchQueries = generateArtSearchQueries(target);
            
            searchQueries.forEach(queryObj => {
                const searchLink = document.createElement('a');
                searchLink.href = queryObj.url;
                searchLink.target = document.getElementById('openInNewTab').checked ? '_blank' : '_self';
                searchLink.className = 'search-link';
                searchLink.rel = 'noopener noreferrer';
                
                searchLink.innerHTML = `
                    <h4><span class="icon">🔍</span> ${queryObj.title}</h4>
                    <p>Query: ${queryObj.query}</p>
                    <p>Target: ${queryObj.target}</p>
                `;
                
                resultsContainer.appendChild(searchLink);
            });
            
            // Add separator between targets
            if (targets.length > 1) {
                const separator = document.createElement('hr');
                separator.style.margin = '30px 0';
                resultsContainer.appendChild(separator);
            }
        });
        
        // Add summary
        const summary = document.createElement('div');
        summary.innerHTML = `
            <div style="background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 8px; margin-top: 20px;">
                <h3>✅ Generated ${generateArtSearchQueries(targets[0]).length * targets.length} search queries for ${targets.length} target(s)</h3>
                <p>Click each link above to view search results. For best results, review 2-3 links per target.</p>
            </div>
        `;
        resultsContainer.appendChild(summary);
    }
    
    function generateArtSearchQueries(target) {
        // Clean the target
        const cleanTarget = target.includes('@') ? 
            target.split('@')[0].replace(/[._]/g, ' ') : 
            target;
        
        // Base search terms
        const baseTerms = [
            `"${cleanTarget}" artist portfolio`,
            `"${cleanTarget}" artwork gallery`,
            `"${cleanTarget}" art exhibition`,
            `${cleanTarget} art OR artist site:behance.net`,
            `${cleanTarget} art OR artist site:deviantart.com`,
            `${cleanTarget} art OR artist site:artstation.com`
        ];
        
        // Advanced search options
        const resultType = document.getElementById('resultType').value;
        let siteLimit = '';
        
        switch(resultType) {
            case 'art':
                siteLimit = ' (site:artsy.net OR site:saatchiart.com OR site:artfinder.com)';
                break;
            case 'news':
                siteLimit = ' (site:artnews.com OR site:hyperallergic.com OR site:artsy.net/news)';
                break;
            case 'profiles':
                siteLimit = ' (site:linkedin.com OR site:instagram.com OR site:facebook.com)';
                break;
        }
        
        // Build queries
        const queries = [];
        
        baseTerms.forEach(term => {
            const queryWithFilters = term + siteLimit;
            const encodedQuery = encodeURIComponent(queryWithFilters);
            const googleUrl = `https://www.google.com/search?q=${encodedQuery}`;
            
            queries.push({
                title: 'General Search',
                query: queryWithFilters,
                url: googleUrl,
                target: cleanTarget
            });
        });
        
        // Add special searches based on selected filters
        if (document.getElementById('artistProfiles').checked) {
            queries.push({
                title: 'Artist Profile Search',
                query: `"${cleanTarget}" artist biography interview`,
                url: `https://www.google.com/search?q=${encodeURIComponent(`"${cleanTarget}" artist biography interview`)}`,
                target: cleanTarget
            });
        }
        
        if (document.getElementById('artworks').checked) {
            queries.push({
                title: 'Artwork Catalog Search',
                query: `"${cleanTarget}" artwork collection museum`,
                url: `https://www.google.com/search?q=${encodeURIComponent(`"${cleanTarget}" artwork collection museum`)}`,
                target: cleanTarget
            });
        }
        
        if (document.getElementById('exhibitions').checked) {
            queries.push({
                title: 'Exhibition History Search',
                query: `"${cleanTarget}" art exhibition gallery show`,
                url: `https://www.google.com/search?q=${encodeURIComponent(`"${cleanTarget}" art exhibition gallery show`)}`,
                target: cleanTarget
            });
        }
        
        if (document.getElementById('socialMedia').checked) {
            queries.push({
                title: 'Social Media Search',
                query: `"${cleanTarget}" artist Instagram OR Behance OR DeviantArt`,
                url: `https://www.google.com/search?q=${encodeURIComponent(`"${cleanTarget}" artist Instagram OR Behance OR DeviantArt`)}`,
                target: cleanTarget
            });
        }
        
        if (document.getElementById('marketData').checked) {
            queries.push({
                title: 'Market Data Search',
                query: `"${cleanTarget}" artwork price sale auction`,
                url: `https://www.google.com/search?q=${encodeURIComponent(`"${cleanTarget}" artwork price sale auction`)}`,
                target: cleanTarget
            });
        }
        
        return queries;
    }
    
    function exportResults() {
        const links = document.querySelectorAll('.search-link');
        if (links.length === 0) {
            alert('No search results to export');
            return;
        }
        
        let exportText = "Art Reconnaissance Tool - Exported Results\n\n";
        exportText += "Generated on: " + new Date().toLocaleString() + "\n\n";
        
        links.forEach((link, index) => {
            const title = link.querySelector('h4').textContent;
            const query = link.querySelector('p').textContent.replace('Query: ', '');
            const url = link.href;
            
            exportText += `${index + 1}. ${title}\n`;
            exportText += `   Query: ${query}\n`;
            exportText += `   URL: ${url}\n\n`;
        });
        
        // Create download
        const blob = new Blob([exportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'art-recon-results.txt';
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    }
    
    // Initialize with sample data
    targetsInput.value = "alex.rivera@artist.com\nmaria.santos@example\nsam.wilson";
});