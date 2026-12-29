filter_data();

// Grab, parse, and return the information from the JSON file
async function getData() {
  const response = await fetch("Ag_data.json");
  const data = await response.json();

  return data;
}

async function filter_data() {
  // Get the data we'll be filtering
  const strata = await getData();

  // Clear existing table
  var table_body = document.getElementById("strata-body");
  var table_head = document.getElementById("strata-head");
  table_body.innerHTML = "";
  table_head.innerHTML = "";

  // Filter the data -------------------------------------------------
  // Filter elements based on their dimension (q)
  let filtered_strata = Object.fromEntries(
    Object.entries(strata).filter(function (element) {
      var q = document.getElementById("q").value;
      var comp_q = document.getElementById("q_filter").value;

      if (q == "all") {
        return true;
      }
      q = Number(q);
      if (comp_q == "eq") {
        if (Math.ceil(element[0].split(",").length / 2) == q) {
          return true;
        }
      } else if (comp_q == "le") {
        if (Math.ceil(element[0].split(",").length / 2) <= q) {
          return true;
        }
      } else if (comp_q == "ge") {
        if (Math.ceil(element[0].split(",").length / 2) >= q) {
          return true;
        }
      }
      return false;
    }),
  );

  // Filter elements based on whether they are indecomposable
  filtered_strata = Object.fromEntries(
    Object.entries(filtered_strata).filter(function (element) {
      if (
        document.getElementById("Indecomposable").checked &&
        element[1].Indecomposable == null
      ) {
        return false;
      } else if (
        document.getElementById("Indecomposable").checked &&
        element[1].Indecomposable.toString() == "true"
      ) {
        return true;
      } else if (
        document.getElementById("Indecomposable").checked &&
        element[1].Indecomposable.toString() == "false"
      ) {
        return false;
      }
      return true;
    }),
  );

  // Filter elements based on how they interact with the SS Locus
  filtered_strata = Object.fromEntries(
    Object.entries(filtered_strata).filter(function (element) {
      var interaction = document.getElementById("SS Locus").value;

      if (interaction == "all") {
        return true;
      }

      if (interaction == "Disjoint" && element[1].SS_Locus_Interaction[0] == "False") {
        return true;
      }

      if (interaction == "Contained In" && element[1].SS_Locus_Interaction[1] == "True") {
        return true;
      }

      if (interaction == "Not Contained" && element[1].SS_Locus_Interaction[1] == "False") {
        return true;
      }

      if (interaction == "Intersects" && element[1].SS_Locus_Interaction[0] == "True") {
        return true;
      }

      if (interaction == "Intersection Unknown" && element[1].SS_Locus_Interaction[0] == "Unknown") {
        return true;
      }

      return false;
    }),
  );

  // Filter elements based on their stratum dimension
  filtered_strata = Object.fromEntries(
    Object.entries(filtered_strata).filter(function (element) {
      var sd = Number(document.getElementById("StratumDim").value);
      var comp_sd = document.getElementById("sd_filter").value;

      if (sd == -1) {
        return true;
      }
      if (comp_sd == "eq") {
        if (Number(element[1].Stratum_Dim) == sd) {
          return true;
        }
      } else if (comp_sd == "le") {
        if (Number(element[1].Stratum_Dim) <= sd) {
          return true;
        }
      } else if (comp_sd == "ge") {
        if (Number(element[1].Stratum_Dim) >= sd) {
          return true;
        }
      }
      return false;
    }),
  );

  var draw_unitary = document.getElementById("display_unitary").checked;

  var head_row = String.raw`<tr>
                <th>Dimension \(q\) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Dimension of parametrized abelian varieties.</span></div></th>
                <th>Elementary Sequence <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The first half of the final sequence, which is defined as \([v_1, v_2, \ldots, v_{2q}]\) such that \(\nu_t = \text{dim}_{k}(N_t)\), where \(0 = N_0 \subseteq N_1 \subseteq \cdots \subseteq N_{2q} = N\) is a final filtration of the underlying polarized \(BT_1\) module.</span></div></th>
                <th>Stratum Dimension <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The stratum dimension is defined as \(\sum_{i=1}^qv_i\) where \([v_1, \ldots, v_q]\) is the elementary sequence.</span></div></th>
                <th>Word(s) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Multisets of primitive words in the alphabet \(\{F, V\}\), where the primitive words up to a rotation corresponding to isomorphism classes of indecomposible \(BT_1\) modules.</span></div></th>
                <th>Weyl Coset (Left) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The minimal length (left) coset representatives corresponding to the unitary \(BT_1\) module, per Moonen</span></div></th>
                <th>Weyl Coset (Right) <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The inverse of the left minimal length coset</span></div></th>
                <th>Harashita Slope <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The first slope of the generic Newton Polygon in \(A_q\). It serves as a lower bound for the first slope in any Newton Polygon in \(M(q-b, b)_{\gamma}.\)</span></div></th>
                <th>TL Slope <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">The slope sequence of the Newton Polygon associated with the tautological lift.</span></div></th>
                <th>Intersects<br>the SS Locus <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">"Intersects" means that the EO stratum and the supersingular locus have nonempty intersection, but makes no further comment.</span></div></th>
                <th>Contained In<br>the SS Locus <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">"Contained in" means the EO stratum is contained in the supersingular locus; "Not Contained" means the EO stratum intersects but is not contained in the supersingular locus.</span></div></th>
                <th>Indecomposable <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Indicates whether the polarized \(BT_1\) module associated to \(M(q-b, b)_{\gamma}\) is indecomposable.</span></div></th>`;

  if (draw_unitary) {
    head_row += `<th>Associated Unitary Strata <div class="tooltip"><i class="fa fa-question-circle"></i><span class="tooltiptext">Tables of unitary strata that share the same elementary sequence.</span></div></th>`;
  }
  head_row += `</tr>`;
  table_head.insertAdjacentHTML("beforeend", head_row);

  // Fill in the table
  Object.entries(filtered_strata).forEach(([EO_Type, Properties]) => {
    // I only want to first half of the EO Type, because the second half I can base on the symmetry property
    var Elem_Seq = EO_Type.split(",")
      .slice(0, Math.ceil(EO_Type.split(`,`).length) / 2)
      .join(", ");

    var TL = Properties.TL_Slopes.toString()
      .split(`,`)
      .join(`}, (`)
      .split(`^`)
      .join(`)^{`);
    TL = String.raw`\((${TL}}\)`;

    var intersects = "";
    var contained_in = "";
    if (Properties.SS_Locus_Interaction[0] == "True") {
      intersects = "&#x2713;";
    } else if (Properties.SS_Locus_Interaction[0] == "Unknown") {
      intersects = "-";
    } else {
      intersects = "&#x2717;";
    }

    if (Properties.SS_Locus_Interaction[1] == "True") {
      contained_in = "&#x2713;";
    } else if (Properties.SS_Locus_Interaction[1] == "Unknown") {
      contained_in = "-";
    } else {
      contained_in = "&#x2717;";
    }

    var table_row = String.raw`
              <td>${Number(EO_Type.split(",").length / 2)}</td>
              <td>[${Elem_Seq}]</td>
              <td>${Properties.Stratum_Dim}</td>
              <td>[${Properties.Words.split(",").join(", ")}]</td>
              <td>[${Properties.Weyl_Coset.split(",").join(", ")}]</td>
              <td>[${Properties.Weyl_Complement.split(",").join(", ")}]</td>
              <td>\(${Properties.HS_Slope.toString().split(",").join("/")}\)</td>
              <td>[${TL}]</td>
              <td>${intersects}</td>
              <td>${contained_in}</td>
              <td>${String(Properties.Indecomposable).charAt(0).toUpperCase() + String(Properties.Indecomposable).slice(1)}</td>`;
    if (draw_unitary) {
      if (Properties.Unitary_Signatures.length == 0) {
        table_row += String.raw`
                <td></td>`;
        table_body.insertAdjacentHTML("beforeend", table_row);
        MathJax.typeset();
      } else {
        var strata_id = "EO--".concat(Elem_Seq.split(", ").join("-"));
        table_row += String.raw`
                <td><table>
                  <thead>
                    <th>Signature</th>
                    <th>\(\gamma\) Indices</th>
                    <th>Stratum Dimension</th>
                  </thead>
                  <tbody id="${strata_id}-associated">
                  </tbody>
                </table></td>
                <tr>`;
      }
    }

    table_row += `</tr>`;
    table_body.insertAdjacentHTML("beforeend", table_row);
    MathJax.typeset();

    if (draw_unitary) {
      // Fill in associated strata
      for (var i = 0; i < Properties.Unitary_Signatures.length; i++) {
        var associated_body = document.getElementById(
          `${strata_id}-associated`,
        );
        var associated_row = String.raw`
          <tr>
            <td>${Properties.Unitary_Signatures[i]}</td>
            <td>${Properties.Unitary_Indices[i]}</td>
            <td>${Properties.Unitary_StratumDim[i]}</td>
          </tr>
          `;
        associated_body.insertAdjacentHTML("beforeend", associated_row);
        MathJax.typeset();
      }
    }
  });
}
