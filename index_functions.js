filter_data();

// Grab, parse, and return the information from the JSON file
async function getData() {
    const response = await fetch("All_Strata.json");
    const data = await response.json();

    return data;
}

async function filter_data() {

    // Get the data we'll be filtering
    const strata = await getData();

    var table_body = document.getElementById("strata-body");
    var table_head = document.getElementById("strata-head");

    // Delete what is currently in the table, because we are going to replace it
    table_body.innerHTML = "";
    table_head.innerHTML = "";

    // Filter elements based on their dimension (q)
    filtered_strata = strata.filter(function (element) {
        var q = document.getElementById("q").value;
        var comp_q = document.getElementById("q_filter").value;

        if (q == "all") {
            return true;
        }
        q = Number(q);
        if (comp_q == "eq") {
            if (Number(element.q) == q) {
                return true;
            }
        } else if (comp_q == "le") {
            if (Number(element.q) <= q) {
                return true;
            }
        } else if (comp_q == "ge") {
            if (Number(element.q) >= q) {
                return true;
            }
        }
        return false;
    });

    // Filter elements based on their stratum dimension
    filtered_strata = filtered_strata.filter(function (element) {
        var sd = Number(document.getElementById("StratumDim").value);
        var comp_sd = document.getElementById("sd_filter").value;
        if (sd == -1) {
            return true;
        }
        if (comp_sd == "eq") {
            if (Number(element.StratumDim) == sd) {
                return true;
            }
        } else if (comp_sd == "le") {
            if (Number(element.StratumDim) <= sd) {
                return true;
            }
        } else if (comp_sd == "ge") {
            if (Number(element.StratumDim) >= sd) {
                return true;
            }
        }
        return false;
    });

    // Filter elements based on signature (a, b)
    filtered_strata = filtered_strata.filter(function (element) {
        var b = document.getElementById("b").value;

        if (b == "all") {
            return true;
        }
        if (element.Signature[1].toString() == b) {
            return true;
        }
        return false;
    });

    // Filter based on whether it is Indecomposable
    filtered_strata = filtered_strata.filter(function (element) {
        if (document.getElementById("Indecomposable").checked && element.Indecomposable.toString() == "true") {
            return true;
        } else if (document.getElementById("Indecomposable").checked && element.Indecomposable.toString() == "false") {
            return false;
        }
        return true;
    });

    // Filter based on the strata's interaction with the SS Locus
    filtered_strata = filtered_strata.filter(function (element) {
        var interaction = document.getElementById("SS Locus").value;
        if (interaction == "all") {
            return true;
        }

        if (interaction == "Disjoint" && element.SS_Locus_Interaction[0] == "False" ) {
            return true;
        }

        if (interaction == "Contained In" && element.SS_Locus_Interaction[1] == "True") {
            return true;
        }

        if (interaction == "Not Contained" && element.SS_Locus_Interaction[1] == "False") {
            return true;
        }

        if (interaction == "Containment Unknown" && element.SS_Locus_Interaction[1] == "Unknown") {
            return true;
        }

        if (interaction == "Intersects" && element.SS_Locus_Interaction[0] == "True") {
            return true;
        }

        if (interaction == "Intersection Unknown" && element.SS_Locus_Interaction[0] == "Unknown") {
            return true;
        }
        return false;
    });

    var draw_diagrams = document.getElementById("display_diagrams").checked;
    var draw_matrices = document.getElementById("display_matrices").checked;

    var head_row = String.raw`<tr>
                <th>Dimension \(q\) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Dimension of parametrized abelian varieties.</span></div></th>
                <th>Signature <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Signature of general unitary group in the Shimura datum defining the unitary Shimura variety</span></div></th>
                <th>\(\gamma\) Indices <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Indices \(u_i\) where \(1 \leq u_1 < \cdots < u_b \leq q\) such that \(\gamma(u_i) = i\)</span></div></th>
                <th>Stratum Dimension <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">\(\mathcal{l}(\gamma) = \sum_{i = 1}^b u_i - \frac{b(b+1)}{2}\)</span></div></th>
                <th>Word(s) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Multisets of primitive words in the alphabet \(\{F, V\}\), where the primitive words up to a rotation corresponding to isomorphism classes of indecomposible \(BT_1\) modules.</span></div></th>
                <th>Elementary Sequence <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The first half of the final sequence, which is defined as \([v_1, v_2, \ldots, v_{2q}]\) such that \(\nu_t = \text{dim}_{k}(N_t)\), where \(0 = N_0 \subseteq N_1 \subseteq \cdots \subseteq N_{2q} = N\) is a final filtration of the underlying polarized \(BT_1\) module.</span></div></th>
                <th>Harashita Slope <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The first slope of the generic Newton Polygon in \(A_q\). It serves as a lower bound for the first slope in any Newton Polygon in \(M(q-b, b)_{\gamma}.\)</span></div></th>
                <th>TL Slope <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The slope sequence of the Newton Polygon associated with the tautological lift.</span></div></th>
                <th>Indecomposable <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Indicates whether the unitary \(BT_1\) module associated to \(M(q-b, b)_{\gamma}\) is indecomposable.</span></div></th>
                <th>Intersects<br>the SS Locus <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">"Intersects" means that the EO stratum and the supersingular locus have nonempty intersection, but makes no further comment.</span></div></th>
                <th>Contained In<br>the SS Locus <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">"Contained in" means the EO stratum is contained in the supersingular locus; "Not Contained" means the EO stratum intersects but is not contained in the supersingular locus.</span></div></th>`;
            MathJax.typeset();
    if (draw_matrices){
        head_row += String.raw`
                <th>F Matrix <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The adjacency matrix of the \(F\) edges in the Kraft Diagram associated with the given stratum.</span></div></th>
                <th>V Matrix <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The adjacency matrix of the \(V\) edges in the Kraft Diagram associated with the given stratum.</span></div></th>
                `;
        MathJax.typeset();
    }
    if (draw_diagrams){
        head_row += String.raw`<th>Kraft Diagram <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">A \(BT_1\) module exhibited as a directed graph.</span></div></th>`;
        MathJax.typeset();
    } 
    head_row += `</tr>`
    MathJax.typeset();
    table_head.insertAdjacentHTML("beforeend", head_row);

    for (s of filtered_strata) {
        var strata_id = "strata-".concat(s.q.toString().concat('__', s.Strata.toString().split(',').join('_')));
        var TL = s.TL_Slope.toString().split(`, `).join(`}, (`).split(`^`).join(`)^{`);
        TL = String.raw`\((${TL}}\)`;
        MathJax.typeset();

        // I only want to first half of the EO Type, because the second half I can base on the symmetry property
        var Elem_Seq = s.EO_Type.toString().split(',').slice(0, Math.ceil(s.EO_Type.length) / 2).join(", ");

        var intersects = "";
        var contained_in = "";
        if (s.SS_Locus_Interaction[0] == "True") {
            intersects = "&#x2713;";
        } else if (s.SS_Locus_Interaction[0] == "Unknown") {
            intersects = "-";
        } else {
            intersects = "&#x2717;";
        }

        if (s.SS_Locus_Interaction[1] == "True") {
            contained_in = "&#x2713;";
        } else if (s.SS_Locus_Interaction[1] == "Unknown") {
            contained_in = "-";
        } else {
            contained_in = "&#x2717;";
        }

        let new_row = String.raw`
                    <tr>
                        <td>${s.q.toString()}</td>
                        <td>(${s.Signature.toString().split(',').join(', ')})</td>
                        <td>${s.Strata.toString().split(',').join(', ')}</td>
                        <td>${s.StratumDim.toString()}</td>
                        <td>${s.Words.join(', ')}</td>
                        <td>[${Elem_Seq}]</td>
                        <td>\(${s.Harashita_Slope.toString().split(',').join('/')}\)</td>
                        <td>[${TL}]</td>
                        <td>${String(s.Indecomposable).charAt(0).toUpperCase() + String(s.Indecomposable).slice(1)}</td>
                        <td>${intersects}</td>
                        <td>${contained_in}</td>`;
        
        if (draw_matrices){
            let F_matrix = String.raw`\[\begin{array}{|${"c".repeat(Number(s.q))}|}${s.F_Matrix.split(',').join('&').split(';').join('\\\\')}\end{array}\]`;
            let V_matrix = String.raw`\[\begin{array}{|${"c".repeat(Number(s.q))}|}${s.V_Matrix.split(',').join('&').split(';').join('\\\\')}\end{array}\]`;
            new_row += `
                        <td>${F_matrix}</td>
                        <td>${V_matrix}</td>
                    `;
        }
        if (draw_diagrams) {
            new_row += `<td><div id="${strata_id}"></div></td>`;
        } 

        new_row += `</tr>`;
        table_body.insertAdjacentHTML("beforeend", new_row);
        MathJax.typeset();

        if (draw_diagrams){
            draw_kraft_diagram(strata_id);
        }
    }
}

async function draw_kraft_diagram(strata_id) {

    // Get the data we'll be filtering
    var strata = await getData();
    const strata_q = strata_id.split('-')[1].split('__')[0];
    const strata_indices = strata_id.split('__')[1].split('_').join(',');

    // Find the particular strata clicked on in the JSON file 
    // This is super inefficient, but I'll deal with that later
    strata = strata.filter(function (element) {
        if (element.q.toString() == strata_q && element.Strata.toString() == strata_indices) {
            return true;
        }
        return false;
    });

    strata = strata[0];

    // Add place for an SVG in the webpage
    //var plot_div = document.getElementById("plot_graph");
    //plot_div.innerHTML = `<svg width="400" height="${strata.q * 120}"></svg>`

    let which_row = d3.select(`#${strata_id}`);
    let svg = which_row.append("svg")
        .attr("width", 400)
        .attr("height", strata.q*120);

    svg.append("defs")
            .append("marker")
            .attr("id", "arrowV")
            .attr("viewBox", "0 0 10 10")
            .attr("refX", 5)
            .attr("refY", 5)
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("orient", "auto-start-reverse")
            .append("path")
            .attr("d", "M0,0L10,5L0,10")
            .attr("fill", "purple");

    svg.append("defs")
            .append("marker")
            .attr("id", "arrowF")
            .attr("viewBox", "0 0 10 10")
            .attr("refX", 5)
            .attr("refY", 5)
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("orient", "auto-start-reverse")
            .append("path")
            .attr("d", "M0,0L10,5L0,10")
            .attr("fill", "orange");

    var source = "";
    var target = "";
    var type = "";

    // Make the title
    svg.append("text")
            .attr("x", 200)
            .attr("y", 35)
            .attr("text-anchor", "middle")
            .attr("font-size", "20px")
            .style("dominant-baseline", "middle")
            .style("fill", "black")
            .text(`q = ${strata.q}, Strata = [${strata.Strata.toString().split(",").join(", ")}]`);

    // Draw the edges first
    for (edge of strata.Graph){
        source = edge.source.substring(1, edge.source.length - 1).split(", ");
        target = edge.target.substring(1, edge.target.length - 1).split(", ");
        type = edge.type;

        if (source[0] == "1") {
            var x1 = 135;
            var x2 = 265;
        } else {
            var x1 = 265;
            var x2 = 135;
        }
        var offset = 5;
        if (type == "V"){
            svg.append("line")
                .attr("x1", x1)
                .attr("x2", x2)
                .attr("y1", (Number(source[1]) * 100) + offset)
                .attr("y2", (Number(target[1]) * 100) + offset)
                .attr("stroke", "purple")
                .attr("stroke-width", 3)
                .attr("marker-end", "url(#arrowV)");
        } else if (type == "F") {
            svg.append("line")
                .attr("x1", x1)
                .attr("x2", x2)
                .attr("y1", (Number(source[1]) * 100) - offset)
                .attr("y2", (Number(target[1]) * 100) - offset)
                .attr("stroke", "orange")
                .attr("stroke-width", 3)
                .attr("marker-end", "url(#arrowF)");
        } 
    }

    // Next, draw the nodes
    for (var i = 1; i <= strata.EO_Type.length / 2; i++){
        var x1 = 100;
        var x2 = 300;
        
        svg.append("circle")
            .attr("cx", x1)
            .attr("cy", i*100)
            .attr("r", 30)
            .style("fill", "white")
            .attr("stroke", "black")
            .attr("stroke-width", 3);

        svg.append("text")
            .attr("x", x1)
            .attr("y", i*100)
            .attr("text-anchor", "middle")
            .attr("font-size", "18px")
            .style("dominant-baseline", "middle")
            .style("fill", "black")
            .text(`(1, ${i})`);

        svg.append("circle")
            .attr("cx", x2)
            .attr("cy", i*100)
            .attr("r", 30)
            .style("fill", "white")
            .attr("stroke", "black")
            .attr("stroke-width", 3);

        svg.append("text")
            .attr("x", x2)
            .attr("y", i*100)
            .attr("text-anchor", "middle")
            .attr("font-size", "18px")
            .style("dominant-baseline", "middle")
            .style("fill", "black")
            .text(`(2, ${i})`);
    }
}
    
/*
 var head_row = String.raw`<tr>
                <th>Dimension q <i class="fa fa-question-circle" id="q-info"></i></th>
                <th>Signature <i class="fa fa-question-circle" id="signature-info"></i></th>
                <th>\(\gamma\) Indices <i class="fa fa-question-circle" id="indices-info"></i></th>
                <th>Stratum Dimension <i class="fa fa-question-circle" id="stratumdim-info"></i></th>
                <th>Word(s) <i class="fa fa-question-circle" id="words-info"></i></th>
                <th>Final Sequence <i class="fa fa-question-circle" id="EOType-info"></i></th>
                <th>Harashita Slope <i class="fa fa-question-circle" id="HS-info"></i></th>
                <th>TL Slope <i class="fa fa-question-circle" id="TL-info"></i></th>
                <th>Indecomposable <i class="fa fa-question-circle" id="indecomposable-info"></i></th>
                <th>SS Locus <i class="fa fa-question-circle" id="SSLocus-info"></i></th>`;

    if (draw_matrices){
        head_row += `
                <th>F Matrix <i class="fa fa-question-circle" id="FMatrix-info"></i></th>
                <th>V Matrix <i class="fa fa-question-circle" id="VMatrix-info"></i></th>
                `;
    }
    if (draw_diagrams){
        head_row += `<th>Kraft Diagram <i class="fa fa-question-circle" id="KraftDiagram-info"></i></th>`;
    } 
    head_row += `</tr>`
    table_head.insertAdjacentHTML("beforeend", head_row);
*/

